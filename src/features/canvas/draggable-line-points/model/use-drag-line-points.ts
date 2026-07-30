import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import Konva from 'konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCanvasContext } from '../../canvas-context';
import { useGuidelines } from '../../guidlines';
import { getMidPoint } from '../../helpers/get-mid-points';
import { isKonvaLineNode, isLineNode } from '../../helpers/is-line-node';
import { transformPoints } from '../../helpers/transform-points';
import { nodeSelectionStore } from '../../node-selection';
import { nodesStore } from '../../nodes';
import { useSnappable } from '../../snappable';
import type { LinePoint } from '../../nodes';
import type { Point } from '../../types';

export function useDragLinePoints() {
	const [isDragging, setIsDragging] = React.useState<boolean>(false);
	const selectedLine = useAtomValue(nodeSelectionStore.getSoloSelectedLine);
	const setIsNodeTransformating = useSetAtom(nodesStore.isNodesTransformatingAtom);
	const setTransformativeNodeIds = useSetAtom(nodesStore.transformativeNodeIdsAtom);
	const updateNodes = useSetAtom(nodesStore.updateNodes);

	const nodeIdRef = React.useRef<string | null>(null);
	const pointIndexRef = React.useRef<number | null>(null);
	const oldPointRef = React.useRef<LinePoint | null>(null);

	const { applyPointSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();
	const { stageRef, selectionOverlayRefs, nodeRefs, invertPointToStage } = useCanvasContext();

	const onDragEnd = useStableCallback(() => {
		const nodeId = nodeIdRef.current;
		const pointIndex = pointIndexRef.current;
		const oldPoint = oldPointRef.current;

		if (nodeId && oldPoint && pointIndex !== null) {
			const nodeRef = nodeRefs.current.get(nodeId);

			if (nodeRef && isKonvaLineNode(nodeRef)) {
				const points = transformPoints(nodeRef.points()).map((point, index) => ({
					...point,
					touched: index % 2 === 0 ? true : false,
				}));
				const activePoint = points[pointIndex];
				let newPoints = points;

				if (activePoint.x !== oldPoint.x || activePoint.y !== oldPoint.y) {
					if (!oldPoint.touched) {
						const prevUntouchedPoint = getMidPoint(points[pointIndex - 1], activePoint);
						const nextUntouchedPoint = getMidPoint(activePoint, points[pointIndex + 1]);

						newPoints = [
							...points.slice(0, pointIndex),
							{ ...prevUntouchedPoint, touched: false },
							{ ...activePoint, touched: true },
							{ ...nextUntouchedPoint, touched: false },
							...points.slice(pointIndex + 1),
						];
					}

					updateNodes({
						nodes: prev =>
							prev.map(node => {
								if (isLineNode(node) && node.id === nodeId) {
									return { ...node, points: newPoints };
								}

								return node;
							}),
					});
				}
			}
		}

		clearGuidelines();
		setIsDragging(false);
		setIsNodeTransformating(false);
		setTransformativeNodeIds(new Set());
		nodeIdRef.current = null;
		pointIndexRef.current = null;
		oldPointRef.current = null;
	});

	const handlePointerDown = useStableCallback(
		(pointIndex: number, event: Konva.KonvaEventObject<PointerEvent>) => {
			const target = event.target;

			if (selectedLine && target instanceof Konva.Circle) {
				const oldPoint = selectedLine.points[pointIndex];

				nodeIdRef.current = selectedLine.id;
				oldPointRef.current = oldPoint;
				pointIndexRef.current = pointIndex;
				setIsDragging(true);
				setIsNodeTransformating(true);
				setTransformativeNodeIds(new Set([selectedLine.id]));
			}
		}
	);

	const handlePointerMove = useStableCallback(() => {
		if (!isDragging) {
			return;
		}

		const oldPoint = oldPointRef.current;
		const nodeId = nodeIdRef.current;
		const pointIndex = pointIndexRef.current;

		if (!nodeId || !oldPoint || pointIndex === null) {
			return;
		}

		const clientPosition = stageRef.current?.getPointerPosition();

		if (!clientPosition) {
			return;
		}

		const snappedClientPosition = applyPointSnap(clientPosition);
		const position = invertPointToStage(snappedClientPosition);

		const overlayRef = selectionOverlayRefs.current.get(nodeId);
		const nodeRef = nodeRefs.current.get(nodeId);

		if (nodeRef && isKonvaLineNode(nodeRef)) {
			const points = transformPoints(nodeRef.points());
			const currentPoint: Point = { x: position.x, y: position.y };

			// Передвигаем не тронутые точки
			if (oldPoint.touched) {
				const prevTouchedPoint = points[pointIndex - 2];
				const nextTouchedPoint = points[pointIndex + 2];

				if (prevTouchedPoint) {
					points[pointIndex - 1] = getMidPoint(prevTouchedPoint, currentPoint);
				}

				if (nextTouchedPoint) {
					points[pointIndex + 1] = getMidPoint(currentPoint, nextTouchedPoint);
				}
			}

			points[pointIndex] = currentPoint;

			const flatPoints = points.flatMap(point => [point.x, point.y]);

			nodeRef.points(flatPoints);

			if (overlayRef && isKonvaLineNode(overlayRef)) {
				overlayRef.points(flatPoints);
			}
		}

		updateGuidelines({ clientPoint: snappedClientPosition });
	});

	const handlePointerUp = useStableCallback(() => {
		if (isDragging) {
			onDragEnd();
		}
	});

	React.useEffect(() => {
		if (isDragging) {
			document.addEventListener('pointermove', handlePointerMove);
			document.addEventListener('pointerup', handlePointerUp);

			return () => {
				document.removeEventListener('pointermove', handlePointerMove);
				document.removeEventListener('pointerup', handlePointerUp);
			};
		}
	}, [isDragging, handlePointerMove, handlePointerUp]);

	return { isDragging, handleDragLinePointsPointerDown: handlePointerDown };
}
