import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCanvasContext } from '../../canvas-context';
import { useGuidelines } from '../../guidlines';
import { isKonvaLineNode, isLineNode } from '../../helpers/is-line-node';
import { transformPoints } from '../../helpers/transform-points';
import { nodeSelectionStore } from '../../node-selection';
import { useSnappable } from '../../snappable';
import { nodesStore } from './store';
import type { LinePoint } from './types';
import type Konva from 'konva';

export function useNodeList() {
	const [selectedNodeIds] = useAtom(nodeSelectionStore.selectedNodeIdsAtom);
	const [isTransformer] = useAtom(nodesStore.isTransformerAtom);
	const setIsNodeDragging = useSetAtom(nodesStore.isNodesDraggingAtom);
	const selecteNodes = useSetAtom(nodeSelectionStore.selectNodes);
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setTransformativeNodeIds = useSetAtom(nodesStore.transformativeNodeIdsAtom);
	const setCandidateNodeIds = useSetAtom(nodeSelectionStore.candidateNodeIdsAtom);
	const clearCandidateNodes = useSetAtom(nodeSelectionStore.clearCandidateNodes);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);

	const { applyRectSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();
	const { selectionOverlayRefs } = useCanvasContext();

	const isDraggingRef = React.useRef<boolean>(false);

	const handleDragStart = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		const node = event.currentTarget;
		const id = node.id();

		if (selectedNodeIds.has(id) && isTransformer) {
			return;
		}

        clearGuidelines()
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

		const snappedPosition = applyRectSnap(node.absolutePosition(), node.getClientRect());

		node.absolutePosition(snappedPosition);

		if (overlay) {
			overlay.absolutePosition(snappedPosition);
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
		const pos = nodeRef.position();
		const overlay = selectionOverlayRefs.current.get(id);

		updateNodes({
			nodes: prev =>
				prev.map(node => {
					if (node.id !== id) {
						return node;
					}

					if (isKonvaLineNode(nodeRef) && isLineNode(node)) {
						const points = transformPoints(nodeRef.points());
						const oldPoints = node.points;
						const newPoints: LinePoint[] = [];

						for (let i = 0; i < points.length; i++) {
							const oldPoint = oldPoints[i];
							const point = points[i];

							newPoints.push({ ...oldPoint, x: point.x + pos.x, y: point.y + pos.y });
						}

						const flatPoints = newPoints.flatMap(point => [point.x, point.y]);

						nodeRef.x(0);
						nodeRef.y(0);
						nodeRef.points(flatPoints);

						if (isKonvaLineNode(overlay)) {
							overlay.x(0);
							overlay.y(0);
							overlay.points(flatPoints);
						}

						return { ...node, points: newPoints };
					}

					if (overlay) {
						overlay.position(pos);
					}

					return { ...node, x: pos.x, y: pos.y };
				}),
		});

		clearGuidelines();
		clearCandidateNodes();
		setTransformativeNodeIds(new Set());
		setIsNodeDragging(false);
		isDraggingRef.current = false;

		console.log('Node: handleDragEnd');
	});

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button === 0) {
			const nodeId = event.currentTarget.id();

			if (nodeId) {
				selecteNodes([nodeId], event.evt.ctrlKey || event.evt.shiftKey ? 'toggle' : 'replace');
			}
		}
	});

	return { handleClick, handleDragStart, handleDragMove, handleDragEnd };
}
