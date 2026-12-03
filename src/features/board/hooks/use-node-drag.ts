import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { isEqual } from 'lodash';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { roundTo } from '@/shared/utils';
import { useBoardContext } from '../board-context';
import { ROUNDING_DECIMALS } from '../constants';
import { nodeSelectionStore } from '../store/node-selection';
import { nodesStore } from '../store/nodes';
import { transformerStore } from '../store/transformer';
import { isKonvaLine } from '../utils/konva-nodes';
import { isLineNode } from '../utils/nodes';
import type { LineNodePoint, NodeType } from '../model/nodes';
import type Konva from 'konva';
import type { NodeConfig } from 'konva/lib/Node';
import type { ArrowConfig } from 'konva/lib/shapes/Arrow';
import { useBoardHandlersContext } from '../board-handlers-context';

export function useNodeDrag() {
	const nodes = useAtomValue(nodesStore.nodesAtom);
	const selectedNodeIds = useAtomValue(nodesStore.selectedNodeIdsAtom);
	const isTransformer = useAtomValue(transformerStore.isTransformerAtom);
	const setIsNodeDragging = useSetAtom(nodesStore.isNodesDraggingAtom);
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setNodeIdsWhileDragging = useSetAtom(nodesStore.nodeIdsWhileDraggingAtom);
	const setCandidateNodeIds = useSetAtom(nodeSelectionStore.candidateNodeIdsAtom);
	const clearCandidateNodes = useSetAtom(nodeSelectionStore.clearCandidateNodes);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);

	const isDraggingRef = React.useRef<boolean>(false);

	const { nodeSelectionOverlayRefs } = useBoardContext();
	const { snappingController } = useBoardHandlersContext()

	const handleDragStart = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		console.log('use-node-drag: handleDragStart[start]');

		const nodeRef = event.currentTarget;
		const nodeId = nodeRef.id();
		const nodeType = nodeRef.name() as NodeType;

		if (selectedNodeIds.has(nodeId) && isTransformer) {
			return;
		}

		if (nodeType === 'frame') {
			nodeRef.stopDrag();
			return;
		}

		clearSelectedNodes();
		setCandidateNodeIds(new Set([nodeId]));
		setNodeIdsWhileDragging(new Set([nodeId]));
		setIsNodeDragging(true);

		isDraggingRef.current = true;

		console.log('use-node-drag: handleDragStart[finish]');
	});

	const handleDragMove = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		console.log('use-node-drag: handleDragMove[start]');

		if (!isDraggingRef.current) {
			return;
		}

		const nodeRef = event.currentTarget;
		const nodeId = nodeRef.id();

		snappingController.drag.move([nodeId], event.evt)

		const overlayRef = nodeSelectionOverlayRefs.current.get(nodeId);
		const position = nodeRef.absolutePosition();

		overlayRef?.absolutePosition(position);

		console.log('use-node-drag: handleDragMove[finish]');
	});

	const handleDragEnd = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		console.log('use-node-drag: handleDragEnd[start]');

		if (!isDraggingRef.current) {
			return;
		}

		snappingController.drag.end()

		const nodeRef = event.currentTarget;
		const id = nodeRef.id();
		const x = nodeRef.x();
		const y = nodeRef.y();
		const overlayRef = nodeSelectionOverlayRefs.current.get(id);

		let hasChanged: boolean = false;

		const updatedNodes = nodes.map(node => {
			if (node.id !== id) {
				return node;
			}

			if (isLineNode(node)) {
				const oldPoints = node.points;
				const newPoints: LineNodePoint[] = oldPoints.map(point => ({
					...point,
					x: roundTo(point.x + x, ROUNDING_DECIMALS),
					y: roundTo(point.y + y, ROUNDING_DECIMALS),
				}));

				const newAttrs: ArrowConfig = {
					x: 0,
					y: 0,
					points: newPoints.flatMap(point => [point.x, point.y])
				}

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
			} else {
				const newX = roundTo(x, ROUNDING_DECIMALS);
				const newY = roundTo(y, ROUNDING_DECIMALS);

				const newAttrs: NodeConfig = {
					x: newX,
					y: newY,
				};

				nodeRef.setAttrs(newAttrs);
				overlayRef?.setAttrs(newAttrs);

				if (node.x === newX && node.y === newY) {
					return node;
				}

				hasChanged = true;

				return { ...node, x: newX, y: newY };
			}
		});

		if (hasChanged) {
			updateNodes({ nodes: updatedNodes, historyDelay: 0 });
		}

		clearCandidateNodes();
		setNodeIdsWhileDragging(new Set());
		setIsNodeDragging(false);

		isDraggingRef.current = false;

		console.log('use-node-drag: handleDragEnd[finish]');
	});

	return { handleDragStart, handleDragMove, handleDragEnd };
}
