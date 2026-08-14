import { useAtomValue } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardContext } from '../../board-context';
import { boardStore } from '../../model';
import { backgroundStore } from '../background';
import { MIN_SHAPE_SIZE, nodesStore } from '../nodes';
import { getGroupSnapPoints } from './get-group-snap-points';
import { getSnapPoints as getSnapPointsFn } from './get-snap-points';
import { getSnapThreshold } from './get-snap-threshold';
import { roundPointToGrid } from './round-point-to-grid';
import type { Point, Rect } from '../../types';
import type { SnapPoints } from './types';
import type Konva from 'konva';

export function useSnappable() {
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const transformativeNodeIds = useAtomValue(nodesStore.transformativeNodeIdsAtom);
	const boardSettings = useAtomValue(boardStore.boardSettingsAtom);

	const { stageRef, nodeRefs, getAbsoluteRect, invertPointToStage, invertPointToViewport } =
		useBoardContext();

	const snapThreshold = getSnapThreshold(zoom);

	function getSnapPoints(): SnapPoints | null {
		const stage = stageRef.current;
		const nodes = nodeRefs.current;

		if (!stage || !boardSettings.snapToObject) {
			return null;
		}

		const untransformativeNodes: Konva.Node[] = [];

		nodes.forEach(node => {
			if (!transformativeNodeIds.has(node.id())) {
				untransformativeNodes.push(node);
			}
		});

		if (untransformativeNodes.length === 0) {
			return null;
		}

		return getSnapPointsFn(untransformativeNodes, stage, getAbsoluteRect, snapThreshold);
	}

	const applyPointSnap = useStableCallback(
		(viewportPoint: Point): { snappedViewportPoint: Point; snappedStagePoint: Point } => {
			const point = invertPointToStage(viewportPoint);
			const roundedPoint = roundPointToGrid(point, snapThreshold, boardSettings.snapToGrid);
			const snapPoints = getSnapPoints();

			if (!snapPoints) {
				return {
					snappedStagePoint: roundedPoint,
					snappedViewportPoint: invertPointToViewport(roundedPoint),
				};
			}

			if (snapPoints.horizontal.length === 0 || snapPoints.vertical.length === 0) {
				return {
					snappedStagePoint: roundedPoint,
					snappedViewportPoint: invertPointToViewport(roundedPoint),
				};
			}

			const newPoint: Point = {
				x: roundedPoint.x,
				y: roundedPoint.y,
			};
			let minDiffX = Infinity;
			let minDiffY = Infinity;

			snapPoints.vertical.forEach(p => {
				const diff = Math.abs(point.x - p);

				if (diff < minDiffX && diff <= snapThreshold) {
					minDiffX = diff;
					newPoint.x = p;
				}
			});

			snapPoints.horizontal.forEach(p => {
				const diff = Math.abs(point.y - p);

				if (diff < minDiffY && diff <= snapThreshold) {
					minDiffY = diff;
					newPoint.y = p;
				}
			});

			return {
				snappedStagePoint: newPoint,
				snappedViewportPoint: invertPointToViewport(newPoint),
			};
		}
	);

	const applyRectSnap = useStableCallback(
		(viewportPoint: Point, viewportRect: Rect): { snappedViewportPoint: Point; snappedStagePoint: Point } => {
			const point = invertPointToStage(viewportPoint);
			const roundedPoint = roundPointToGrid(point, snapThreshold, boardSettings.snapToGrid);
			const snapPoints = getSnapPoints();

			if (!snapPoints) {
				return {
					snappedStagePoint: roundedPoint,
					snappedViewportPoint: invertPointToViewport(roundedPoint),
				};
			}

			if (snapPoints.horizontal.length === 0 || snapPoints.vertical.length === 0) {
				return {
					snappedStagePoint: roundedPoint,
					snappedViewportPoint: invertPointToViewport(roundedPoint),
				};
			}

			const rect = getAbsoluteRect(viewportRect);

			// Не снепим прямые тонкие линии
			if (rect.height < MIN_SHAPE_SIZE || rect.width < MIN_SHAPE_SIZE) {
				return {
					snappedStagePoint: roundedPoint,
					snappedViewportPoint: invertPointToViewport(roundedPoint),
				};
			}

			const groupSnapPoints = getGroupSnapPoints(rect, snapThreshold);

			const newPoint: Point = {
				x: roundedPoint.x,
				y: roundedPoint.y,
			};
			let minDiffX = Infinity;
			let minDiffY = Infinity;

			groupSnapPoints.forEach(groupSnapPoint => {
				snapPoints.vertical.forEach(snapPoint => {
					const diff = Math.abs(groupSnapPoint.x - snapPoint);

					if (diff < minDiffX && diff <= snapThreshold) {
						minDiffX = diff;
						newPoint.x = snapPoint + point.x - groupSnapPoint.x;
					}
				});
				snapPoints.horizontal.forEach(snapPoint => {
					const diff = Math.abs(groupSnapPoint.y - snapPoint);

					if (diff < minDiffY && diff <= snapThreshold) {
						minDiffY = diff;
						newPoint.y = snapPoint + point.y - groupSnapPoint.y;
					}
				});
			});

			return {
				snappedStagePoint: newPoint,
				snappedViewportPoint: invertPointToViewport(newPoint),
			};
		}
	);

	return { applyPointSnap, applyRectSnap };
}
