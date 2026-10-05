import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { backgroundStore } from '../../background';
import { useGuidelines } from '../../guidlines';
import { nodeSelectionStore } from '../../node-selection';
import { useSnappable } from '../../snappable';
import { transformerStore } from '../../transformer';
import { isKonvaLine, isLineNode, transformPoints } from '../helpers';
import { nodesStore } from './store';
import type { LinePoint, NodeType } from './types';
import type Konva from 'konva';
import { isEqual } from 'lodash';
import { roundToStep } from '@/shared/helpers';

export function useNodeList() {
	const nodes = useAtomValue(nodesStore.nodesAtom)
	const selectedNodeIds = useAtomValue(nodeSelectionStore.selectedNodeIdsAtom);
	const isTransformer = useAtomValue(transformerStore.isTransformerAtom);
	const hasBackgroundDragged = useAtomValue(backgroundStore.hasBackgroundDraggedAtom);
	const setIsNodeDragging = useSetAtom(nodesStore.isNodesDraggingAtom);
	const selectNodes = useSetAtom(nodeSelectionStore.selectNodes);
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setTransformativeNodeIds = useSetAtom(nodesStore.transformativeNodeIdsAtom);
	const setCandidateNodeIds = useSetAtom(nodeSelectionStore.candidateNodeIdsAtom);
	const clearCandidateNodes = useSetAtom(nodeSelectionStore.clearCandidateNodes);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);
	const setOpenedContextMenu = useSetAtom(boardStore.openedContextMenuAtom);

	const { applyRectSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();
	const { selectionOverlayRefs } = useBoardContext();

	const isDraggingRef = React.useRef<boolean>(false);

	const handleDragStart = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		const node = event.currentTarget;
		const id = node.id();

		if (selectedNodeIds.has(id) && isTransformer) {
			return;
		}

		if (node.name() as NodeType === 'Frame') {
			node.stopDrag()
			return
		}

		clearGuidelines();
		clearSelectedNodes();
		setCandidateNodeIds(new Set([id]));
		setTransformativeNodeIds(new Set([id]));
		setIsNodeDragging(true);
		isDraggingRef.current = true;

		console.log('Node: handleDragStart');
	});

	const handleDragMove = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		if (!isDraggingRef.current) {
			return;
		}

		const node = event.currentTarget;

		const id = node.id();
		const overlay = selectionOverlayRefs.current.get(id);

		const { snappedViewportPoint } = applyRectSnap(node.absolutePosition(), node.getClientRect());

		node.absolutePosition(snappedViewportPoint);

		if (overlay) {
			overlay.absolutePosition(snappedViewportPoint);
		}

		updateGuidelines({ nodes: node });

		console.log('Node: handleDragMove');
	});

	const handleDragEnd = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		if (!isDraggingRef.current) {
			return;
		}

		const nodeRef = event.currentTarget;
		const id = nodeRef.id();
		const x = roundToStep(nodeRef.x(), 0.01)
		const y = roundToStep(nodeRef.y(), 0.01)

		let hasChanged: boolean = false

		const updatedNodes = nodes.map(node => {
				if (node.id !== id) {
						return node;
					}

					if (isLineNode(node)) {
						if (!isKonvaLine(nodeRef)) {
							return node
						}

						const points = transformPoints(nodeRef.points());
						const oldPoints = node.points;
						const newPoints: LinePoint[] = [];

						for (let i = 0; i < points.length; i++) {
							const oldPoint = oldPoints[i];
							const point = points[i];

							newPoints.push({ ...oldPoint, x: point.x + x, y: point.y + y });
						}

						const flatPoints = newPoints.flatMap(point => [point.x, point.y]);

						nodeRef.x(0);
						nodeRef.y(0);
						nodeRef.points(flatPoints);

						const overlay = selectionOverlayRefs.current.get(id);

						if (isKonvaLine(overlay)) {
							overlay.x(0);
							overlay.y(0);
							overlay.points(flatPoints);
						}

						if (isEqual(node.points, newPoints)) {
							return node
						}

						hasChanged = true

						return { ...node, points: newPoints };
					} else {
						if (node.x === x && node.y === y) {
							return node
						}

						hasChanged = true

						return { ...node, x: x, y: y };
					}

		})

		if (hasChanged) {
			updateNodes({nodes: updatedNodes})
		}

		clearGuidelines();
		clearCandidateNodes();
		setTransformativeNodeIds(new Set());
		setIsNodeDragging(false);
		isDraggingRef.current = false;

		console.log('Node: handleDragEnd');
	});

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button === 0) {
			const node = event.currentTarget
			const nodeId = node.id();
			const nodeType = node.name() as NodeType

			if (nodeType === 'Frame' && selectedNodeIds.size > 0 && !event.evt.ctrlKey && !event.evt.shiftKey) {
				clearSelectedNodes()
				return
			}

			if (nodeId) {
				selectNodes([nodeId], event.evt.ctrlKey || event.evt.shiftKey ? 'toggle' : 'replace');
			}
		}
	});

	const handlePointerUp = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button === 2 && !hasBackgroundDragged) {
			const nodeId = event.currentTarget.id();

			if (nodeId) {
				setOpenedContextMenu('nodes');
				selectNodes([nodeId], 'replace');
			}
		}
	});

	return { handleClick, handleDragStart, handleDragMove, handleDragEnd, handlePointerUp };
}
