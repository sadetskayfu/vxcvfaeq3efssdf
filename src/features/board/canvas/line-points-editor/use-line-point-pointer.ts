import * as React from 'react';
import { useSetAtom, useStore } from 'jotai';
import { isEqual } from 'lodash';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { isLeftClick } from '@/shared/utils';
import { useBoardContext } from '../../board-context';
import { useBoardHandlersContext } from '../../board-handlers-context';
import { boardStore } from '../../store/board';
import { nodesStore } from '../../store/nodes';
import { hasMinDragDistance, roundPoint } from '../../utils/geometry';
import { expandPoints, getVertices } from '../../utils/geometry/points';
import { getKonvaLine, getLineTension, isKonvaLine, isLineNode } from '../../utils/nodes';
import type { Point, Position } from '../../types';
import type Konva from 'konva';

export function useLinePointPointer() {
	const store = useStore();
	const setSelectedLinePoint = useSetAtom(nodesStore.selectedLinePointAtom);
	const setEditableLinePoints = useSetAtom(nodesStore.editableLinePointsAtom);
	const setDraggedLinePoint = useSetAtom(nodesStore.draggedLinePointAtom);

	const cleanupRef = React.useRef<(() => void) | null>(null);

	const { snappingController } = useBoardHandlersContext();
	const { invertPointToStage, nodeRefs, nodeSelectionOverlayRefs } = useBoardContext();

	const handlePointerDown = useStableCallback(
		(event: Konva.KonvaEventObject<PointerEvent>, pointIndex: number) => {
			if (!isLeftClick(event.evt)) {
				return;
			}

			const nodeId = store.get(nodesStore.editableNodeAtom)?.id ?? null;
			const node = store.get(nodesStore.getNodeById(nodeId));

			if (!nodeId || !node || !isLineNode(node)) {
				return;
			}

			cleanupRef.current?.();

			snappingController.init();

			const startPisition: Position = { x: event.evt.clientX, y: event.evt.clientY };
			const tension = getLineTension(node);
			const pointsBeforeDrag = store.get(nodesStore.editableLinePointsAtom);

			let draggedIndex = pointIndex;
			let isDragging = false;

			const parentOrigin = store.get(nodesStore.nodeTreeAtom).originOf(nodeId);

			const getLocalPosition = (event: PointerEvent): Point => {
				let worldPosition = invertPointToStage({ x: event.clientX, y: event.clientY });

				const snappedPositions = snappingController.vertices.move(event);

				if (snappedPositions?.[0]) {
					worldPosition = snappedPositions[0];
				}

				return { x: worldPosition.x - parentOrigin.x, y: worldPosition.y - parentOrigin.y };
			};

			const handlePointerMove = (event: PointerEvent) => {
				if (!isDragging) {
					if (!hasMinDragDistance(startPisition, { x: event.clientX, y: event.clientY })) {
						return;
					}

					isDragging = true;

					const points = store.get(nodesStore.editableLinePointsAtom);
					const point = points ? points[draggedIndex] : null;

					if (!points || !point) {
						return;
					}

					if (!point.vertex) {
						const newPoints = points.map((point, index) =>
							index === draggedIndex ? { ...point, vertex: true } : point
						);
						const promotedOrdinal =
							newPoints.slice(0, draggedIndex + 1).filter(point => point.vertex).length - 1;
						draggedIndex = promotedOrdinal * 2;
						const newVertices = getVertices(newPoints);
						setEditableLinePoints(expandPoints(newVertices, tension));
					}

					setSelectedLinePoint(null);
					setDraggedLinePoint({ nodeId, index: draggedIndex });

					snappingController.vertices.start(
						nodeId,
						[draggedIndex],
						[{ x: point.x + parentOrigin.x, y: point.y + parentOrigin.y }]
					);
				}

				const points = store.get(nodesStore.editableLinePointsAtom);
				const point = points ? points[draggedIndex] : null;

				if (!points || !point) {
					return;
				}

				const localPosition = getLocalPosition(event);

				const newPoints = points.map((point, index) =>
					index === draggedIndex
						? { x: localPosition.x, y: localPosition.y, vertex: point.vertex }
						: point
				);
				const newVertices = getVertices(newPoints);

				const nodeRef = nodeRefs.current.get(nodeId);
				const overlayRef = nodeSelectionOverlayRefs.current.get(nodeId);
				const flatPoints = newVertices.flatMap(point => [point.x, point.y]);

				const lineRef = getKonvaLine(nodeRef);
				lineRef?.points(flatPoints);

				if (isKonvaLine(overlayRef)) {
					overlayRef.points(flatPoints);
				}

				setEditableLinePoints(expandPoints(newVertices, tension));
			};

			const finish = (shouldCommit: boolean) => {
				cleanup();
				snappingController.vertices.end();
				setDraggedLinePoint(null);

				if (!isDragging) {
					const points = store.get(nodesStore.editableLinePointsAtom);

					if (points) {
						setSelectedLinePoint(
							points[draggedIndex]?.vertex ? { nodeId, index: draggedIndex } : null
						);
					}

					return;
				}

				setSelectedLinePoint({ nodeId, index: draggedIndex });

				if (shouldCommit) {
					const nodes = store.get(nodesStore.nodesAtom);
					const newPoints = store.get(nodesStore.editableLinePointsAtom);
					const { snapToPixel } = store.get(boardStore.boardSettingsAtom);
					const newVertices = getVertices(newPoints ?? []).map(point =>
						roundPoint(point, snapToPixel)
					);

					let hasChanged = false;

					const updatedNodes = nodes.map(node => {
						if (node.id === nodeId && isLineNode(node)) {
							if (isEqual(newVertices, node.points)) {
								return node;
							}

							hasChanged = true;

							return { ...node, points: newVertices };
						}

						return node;
					});

					if (hasChanged) {
						store.set(nodesStore.updateNodes, { nodes: updatedNodes, historyDelay: 0 });
					}
				} else {
					const nodeRef = nodeRefs.current.get(nodeId);
					const overlayRef = nodeSelectionOverlayRefs.current.get(nodeId);
					const flatPoints = node.points.flatMap(point => [point.x, point.y]);

					const lineRef = getKonvaLine(nodeRef);
					lineRef?.points(flatPoints);
					if (isKonvaLine(overlayRef)) {
						overlayRef.points(flatPoints);
					}

					setEditableLinePoints(pointsBeforeDrag);
				}
			};

			const handlePointerUp = () => finish(true);
			const handleKeyDown = (keyEvent: KeyboardEvent) => {
				if (keyEvent.key === 'Escape') {
					finish(false);
				}
			};

			function cleanup() {
				window.removeEventListener('pointermove', handlePointerMove);
				window.removeEventListener('pointerup', handlePointerUp);
				window.removeEventListener('pointercancel', handlePointerUp);
				window.removeEventListener('keydown', handleKeyDown);
				cleanupRef.current = null;
			}

			cleanupRef.current = cleanup;

			window.addEventListener('pointermove', handlePointerMove);
			window.addEventListener('pointerup', handlePointerUp);
			window.addEventListener('pointercancel', handlePointerUp);
			window.addEventListener('keydown', handleKeyDown);
		}
	);

	React.useEffect(() => () => cleanupRef.current?.(), []);

	return { handlePointerDown };
}
