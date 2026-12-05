import * as React from 'react'
import { useSetAtom, useStore } from 'jotai';
import { isEqual } from 'lodash';
import { roundTo } from '@/shared/utils';
import { useBoardContext } from '../../board-context';
import { useBoardHandlersContext } from '../../board-handlers-context';
import { MIN_NODE_SIZE, ROUNDING_DECIMALS } from '../../constants';
import { nodesStore } from '../../store/nodes';
import { stageStore } from '../../store/stage';
import { transformerStore } from '../../store/transformer';
import { normalizeAngle } from '../../utils/geometry';
import { isKonvaLine } from '../../utils/konva-nodes';
import { calculateNodeRect, isFigureNode, isFrameNode, isLineNode } from '../../utils/nodes';
import { ROTATE_ANCHOR_NAME } from './anchor-names';
import type { LineNodePoint } from '../../model/nodes';
import type Konva from 'konva';
import type { NodeConfig } from 'konva/lib/Node';
import type { ArrowConfig } from 'konva/lib/shapes/Arrow';
import type { Transformer } from 'konva/lib/shapes/Transformer';

function isRotate(transformer: Transformer) {
	return transformer.getActiveAnchor() === ROTATE_ANCHOR_NAME;
}

export function useTransformerTransform() {
	const store = useStore()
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
	}, [])

	const updateTransformDimensions = React.useCallback((transformer: Transformer) => {
		const zoom = store.get(stageStore.zoomAtom)
		const size = transformer.size();

		setTransformerDimensions({
			width: roundTo(size.width / zoom, 0),
			height: roundTo(size.height / zoom, 0),
		});
	}, [])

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

			overlayRef?.setAttrs({
				x: node.x(),
				y: node.y(),
				scaleX: node.scaleX(),
				scaleY: node.scaleY(),
				rotation: node.rotation(),
			});
		});

		if (isRotate(transformer)) {
			updateTransformRotation(transformer);
		} else {
			updateTransformDimensions(transformer);
		}

		setTransformerRect(calculateNodeRect(transformer));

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

			if (isFrameNode(node)) {
				const newX = roundTo(x, ROUNDING_DECIMALS);
				const newY = roundTo(y, ROUNDING_DECIMALS);
				const newWidth = roundTo(Math.max(node.width * scaleX, MIN_NODE_SIZE), ROUNDING_DECIMALS);
				const newHeight = roundTo(Math.max(node.height * scaleY, MIN_NODE_SIZE), ROUNDING_DECIMALS);

				const newAttrs: NodeConfig = {
					x: newX,
					y: newY,
					width: newWidth,
					height: newHeight,
					scaleX: 1,
					scaleY: 1,
				};

				nodeRef.setAttrs(newAttrs);
				overlayRef?.setAttrs(newAttrs);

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

			if (isFigureNode(node)) {
				const newX = roundTo(x, ROUNDING_DECIMALS);
				const newY = roundTo(y, ROUNDING_DECIMALS);
				const newWidth = roundTo(Math.max(node.width * scaleX, MIN_NODE_SIZE), ROUNDING_DECIMALS);
				const newHeight = roundTo(Math.max(node.height * scaleY, MIN_NODE_SIZE), ROUNDING_DECIMALS);
				const newRotation = roundTo(rotation, 1);

				const newAttrs: NodeConfig = {
					x: newX,
					y: newY,
					width: newWidth,
					height: newHeight,
					rotation: newRotation,
					scaleX: 1,
					scaleY: 1,
				};

				nodeRef.setAttrs(newAttrs);
				overlayRef?.setAttrs(newAttrs);

				if (
					node.x === newX &&
					node.y === newY &&
					node.width === newWidth &&
					node.height === newHeight &&
					node.rotation === newRotation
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
					rotation: newRotation,
				};
			}

			if (isLineNode(node)) {
				const transform = nodeRef.getTransform();
				const oldPoints = node.points;
				const newPoints: LineNodePoint[] = [];

				for (let i = 0; i < oldPoints.length; i++) {
					const oldPoint = oldPoints[i];
					const newPoint = transform.point(oldPoints[i]);

					newPoints.push({
						...oldPoint,
						x: roundTo(newPoint.x, ROUNDING_DECIMALS),
						y: roundTo(newPoint.y, ROUNDING_DECIMALS),
					});
				}

				const newAttrs: ArrowConfig = {
					points: newPoints.flatMap(point => [point.x, point.y]),
					x: 0,
					y: 0,
					scaleX: 1,
					scaleY: 1,
					skewX: 0,
					skewY: 0,
					rotation: 0,
				};

				if (isKonvaLine(nodeRef)) {
					nodeRef.setAttrs(newAttrs);
				}

				if (isKonvaLine(overlayRef)) {
					overlayRef.setAttrs(newAttrs);
				}

				if (isEqual(oldPoints, newPoints)) {
					return node;
				}

				hasChanged = true;

				return { ...node, points: newPoints };
			}

			return node;
		});

		if (hasChanged) {
			updateNodes({ nodes: updatedNodes, historyDelay: 0 });
		}

		setTransformerRect(calculateNodeRect(transformer));

		console.log('useTransformerTransform: handleTransformEnd[finish]');
	}, []);

	return { handleTransformStart, handleTransformMove, handleTransformEnd };
}
