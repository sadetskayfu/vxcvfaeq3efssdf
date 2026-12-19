import * as React from 'react';
import { useSetAtom, useStore } from 'jotai';
import { isEqual } from 'lodash';
import { roundTo } from '@/shared/utils';
import { useBoardContext } from '../../board-context';
import { useBoardHandlersContext } from '../../board-handlers-context';
import { MIN_BOX_NODE_SIZE } from '../../constants';
import { applyPatches, ejectNodesOutsideParent, Tree } from '../../modules/tree';
import { boardStore } from '../../store/board';
import { nodesStore } from '../../store/nodes';
import { getNodeById } from '../../store/nodes/selectors';
import { stageStore } from '../../store/stage';
import { transformerStore } from '../../store/transformer';
import { normalizeAngle, round, roundPoint } from '../../utils/geometry';
import {
	getKonvaLine,
	isKonvaLine,
	isLineNode,
	nodeTreeOptions,
	translateNode,
} from '../../utils/nodes';
import { ROTATE_ANCHOR_NAME } from './anchor-names';
import { applyFlipToBox } from './apply-flip-to-box';
import { getTransformerRect } from './get-transformer-rect';
import type { MyNode } from '../../model/nodes';
import type Konva from 'konva';
import type { NodeConfig } from 'konva/lib/Node';
import type { Transformer } from 'konva/lib/shapes/Transformer';

function isRotate(transformer: Transformer) {
	return transformer.getActiveAnchor() === ROTATE_ANCHOR_NAME;
}

export function useTransformerTransform() {
	const store = useStore();
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setNodeIdsWhileTransforing = useSetAtom(transformerStore.nodeIdsWhileTransformingAtom);
	const setIsNodeTransforming = useSetAtom(transformerStore.isNodesTransformingAtom);
	const setTransformerDimensions = useSetAtom(transformerStore.transformerDimensionsAtom);
	const setTransformerRotation = useSetAtom(transformerStore.transformerRotationAtom);
	const setTransformerRect = useSetAtom(transformerStore.setTransformerRect);

	const { transformerRef, nodeSelectionOverlayRefs } = useBoardContext();
	const { snappingController } = useBoardHandlersContext();

	const updateTransformRotation = React.useCallback((transformer: Transformer) => {
		setTransformerRotation(roundTo(normalizeAngle(transformer.rotation()), 0));
	}, []);

	const updateTransformDimensions = React.useCallback((transformer: Transformer) => {
		const zoom = store.get(stageStore.zoomAtom);
		const size = transformer.size();

		setTransformerDimensions({
			width: roundTo(size.width / zoom, 0),
			height: roundTo(size.height / zoom, 0),
		});
	}, []);

	const handleTransformStart = React.useCallback(() => {
		console.log('useTransformerTransform: handleTransformStart[start]');

		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		snappingController.transformerProps.onTransformStart();

		const nodeIds = new Set<string>();

		transformer.nodes().forEach(node => {
			nodeIds.add(node.id());
		});

		setNodeIdsWhileTransforing(nodeIds);
		setIsNodeTransforming(true);

		console.log('useTransformerTransform: handleTransformStart[finish]');
	}, []);

	const handleTransformMove = React.useCallback(() => {
		console.log('useTransformerTransform: handleTransformMove[start]');

		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		transformer.nodes().forEach(node => {
			const nodeId = node.id();
			const overlayRef = nodeSelectionOverlayRefs.current.get(nodeId);

			if (isKonvaLine(overlayRef)) {
				const lineNode = store.get(getNodeById(nodeId));

				if (lineNode && isLineNode(lineNode)) {
					const groupTransform = node.getTransform();
					const newPoints = lineNode.points.map(point => groupTransform.point(point));

					overlayRef.points(newPoints.flatMap(point => [point.x, point.y]));
				}
			} else {
				overlayRef?.setAttrs({
					scaleX: node.scaleX(),
					scaleY: node.scaleY(),
					rotation: node.rotation(),
				});
				overlayRef?.absolutePosition(node.absolutePosition());
			}
		});

		if (isRotate(transformer)) {
			updateTransformRotation(transformer);
		} else {
			updateTransformDimensions(transformer);
		}

		setTransformerRect(getTransformerRect(transformer));

		console.log('useTransformerTransform: handleTransformMove[finish]');
	}, []);

	const handleTransformEnd = React.useCallback(() => {
		console.log('useTransformerTransform: handleTransformEnd[start]');

		snappingController.transformerProps.onTransformEnd();
		setNodeIdsWhileTransforing(new Set());
		setIsNodeTransforming(false);
		setTransformerDimensions(null);
		setTransformerRotation(null);

		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const { snapToPixel } = store.get(boardStore.boardSettingsAtom);
		const nodeRefs: Record<string, Konva.Node> = {};

		transformer.nodes().forEach(node => {
			nodeRefs[node.id()] = node;
		});

		let hasChanged: boolean = false;

		const updatedNodes = store.get(nodesStore.nodesAtom).map(node => {
			const nodeRef = nodeRefs[node.id];

			if (!nodeRef) {
				return node;
			}

			const overlayRef = nodeSelectionOverlayRefs.current.get(node.id);
			const x = nodeRef.x();
			const y = nodeRef.y();
			const rotation = nodeRef.rotation();
			const scaleX = nodeRef.scaleX();
			const scaleY = nodeRef.scaleY();

			if (node.type === 'section' || node.type === 'frame') {
				const newX = round(x, snapToPixel);
				const newY = round(y, snapToPixel);
				const newWidth = round(Math.max(node.width * scaleX, MIN_BOX_NODE_SIZE), snapToPixel);
				const newHeight = round(Math.max(node.height * scaleY, MIN_BOX_NODE_SIZE), snapToPixel);

				const newAttrs: NodeConfig = {
					x: newX,
					y: newY,
					width: newWidth,
					height: newHeight,
					scaleX: 1,
					scaleY: 1,
				};

				nodeRef.setAttrs(newAttrs);
				overlayRef?.setAttrs({ ...newAttrs, x: undefined, y: undefined });
				overlayRef?.absolutePosition(nodeRef.absolutePosition());

				if (
					node.x === newX &&
					node.y === newY &&
					node.width === newWidth &&
					node.height === newHeight
				) {
					return node;
				}

				hasChanged = true;

				return {
					...node,
					x: newX,
					y: newY,
					width: newWidth,
					height: newHeight,
				};
			}

			if (node.type === 'figure') {
				const flippedBox = applyFlipToBox(
					{
						x,
						y,
						width: node.width,
						height: node.height,
						scaleX,
						scaleY,
						rotation,
					},
					{ flippedX: node.flippedX, flippedY: node.flippedY },
					snapToPixel
				);

				const newAttrs: NodeConfig = {
					x: flippedBox.x,
					y: flippedBox.y,
					width: flippedBox.width,
					height: flippedBox.height,
					rotation: flippedBox.rotation,
					scaleX: 1,
					scaleY: 1,
				};

				nodeRef.setAttrs(newAttrs);
				overlayRef?.setAttrs({ ...newAttrs, x: undefined, y: undefined });
				overlayRef?.absolutePosition(nodeRef.absolutePosition());

				if (
					node.x === flippedBox.x &&
					node.y === flippedBox.y &&
					node.width === flippedBox.width &&
					node.height === flippedBox.height &&
					node.rotation === flippedBox.rotation &&
					node.flippedX === flippedBox.flippedX &&
					node.flippedY === flippedBox.flippedY
				) {
					return node;
				}

				hasChanged = true;

				return {
					...node,
					...flippedBox,
				};
			}

			if (node.type === 'drawnLine') {
				// Штрих масштабируется как обычная фигура: трансформ группы Konva сохраняется как есть,
				// точки не пересчитываются (толщина штриха растёт вместе с ним).
				const newRotation = round(normalizeAngle(rotation), snapToPixel);

				nodeRef.rotation(newRotation);
				overlayRef?.setAttrs({ scaleX, scaleY, rotation: newRotation });
				overlayRef?.absolutePosition(nodeRef.absolutePosition());

				if (
					node.x === x &&
					node.y === y &&
					node.rotation === newRotation &&
					node.scaleX === scaleX &&
					node.scaleY === scaleY
				) {
					return node;
				}

				hasChanged = true;

				return { ...node, x, y, rotation: newRotation, scaleX, scaleY };
			}

			if (isLineNode(node)) {
				const transform = nodeRef.getTransform();
				const newPoints = node.points.map(point => roundPoint(transform.point(point), snapToPixel));

				const flatPoints = newPoints.flatMap(point => [point.x, point.y]);
				const newAttrs: Konva.NodeConfig = {
					x: 0,
					y: 0,
					scaleX: 1,
					scaleY: 1,
					skewX: 0,
					skewY: 0,
					rotation: 0,
				};

				const lineRef = getKonvaLine(nodeRef);

				nodeRef.setAttrs(newAttrs);
				lineRef?.points(flatPoints);

				if (isKonvaLine(overlayRef)) {
					overlayRef.setAttrs({
						...newAttrs,
						points: flatPoints,
					});
					overlayRef.absolutePosition(nodeRef.absolutePosition());
				}

				if (isEqual(node.points, newPoints)) {
					return node;
				}

				hasChanged = true;

				return { ...node, points: newPoints };
			}

			return node;
		});

		const nodesToCheckIds: string[] = [];
		const treeAfterResize = new Tree<MyNode>(updatedNodes, nodeTreeOptions);

		transformer.nodes().forEach(transformedNodeRef => {
			const transformedNodeId = transformedNodeRef.id();

			if (treeAfterResize.isContainer(transformedNodeId)) {
				nodesToCheckIds.push(...treeAfterResize.children(transformedNodeId));
			} else {
				nodesToCheckIds.push(transformedNodeId);
			}
		});

		const ejectionPatches = ejectNodesOutsideParent(treeAfterResize, nodesToCheckIds);
		const nodesAfterEjection =
			ejectionPatches.length > 0
				? applyPatches(updatedNodes, ejectionPatches, translateNode, snapToPixel)
				: updatedNodes;

		if (hasChanged || ejectionPatches.length > 0) {
			updateNodes({ nodes: nodesAfterEjection, historyDelay: 0 });
		}

		queueMicrotask(() => {
			transformer.forceUpdate();
			setTransformerRect(getTransformerRect(transformer));
		});

		console.log('useTransformerTransform: handleTransformEnd[finish]');
	}, []);

	return { handleTransformStart, handleTransformMove, handleTransformEnd };
}
