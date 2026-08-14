import { useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { boardStore } from '@/features/board/model';
import { areEqualWithTolerance } from '@/shared/helpers';
import { backgroundStore } from '../../background';
import { nodesStore } from '../../nodes';
import { getGroupSnapPoints, getSnapThreshold } from '../../snappable';
import { getGroupRect } from './get-group-rect';
import { getSnapPoints as getSnapPointsFn } from './get-snap-points';
import { guidelinesStore } from './index';
import type {
	DistanceLine,
	Guideline,
	HorizontalLineDirection,
	SnapPoint,
	SnapPointPosition,
	VerticalLineDirection,
} from './types';
import type { Point } from '@/features/board/types';
import type Konva from 'konva';

const verticalPair: SnapPointPosition[][] = [
	['top-left', 'bottom-left'],
	['top-right', 'bottom-right'],
	['top-center', 'bottom-center'],
];
const horizontalPair: SnapPointPosition[][] = [
	['top-left', 'top-right'],
	['bottom-left', 'bottom-right'],
	['middle-left', 'middle-right'],
];

export function useGuidelines() {
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const boardSettings = useAtomValue(boardStore.boardSettingsAtom);
	const transformativeNodeIds = useAtomValue(nodesStore.transformativeNodeIdsAtom);
	const setGuidlines = useSetAtom(guidelinesStore.guidelinesAtom);
	const setDistanceLines = useSetAtom(guidelinesStore.distanceLinesAtom);
	const clearGuidelines = useSetAtom(guidelinesStore.clearGuidelines);

	const { stageRef, nodeRefs, invertPointToStage, getAbsoluteRect } = useBoardContext();

	const snapThreshold = getSnapThreshold(zoom);

	function getSnapPoints(): SnapPoint[] | null {
		const stage = stageRef.current;
		const nodes = nodeRefs.current;

		if (
			!stage ||
			!boardSettings.showGuidelines ||
			(!boardSettings.snapToGrid && !boardSettings.snapToObject)
		) {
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

	function updateGuidelines({
		nodes,
		viewportPoint,
	}: {
		nodes?: Konva.Node | Konva.Node[];
		viewportPoint?: Point;
	}) {
		if (!nodes && !viewportPoint) {
			return;
		}

		const snapPoints = getSnapPoints();

		if (!snapPoints || snapPoints.length === 0) {
			return;
		}

		const distanceLines: DistanceLine[] = [];
		const guidlines: Guideline[] = [];

		const verticalGuidlines: Set<number> = new Set(); // x
		const horizontalGuidlines: Set<number> = new Set(); // y

		if (nodes) {
			let verticalDistanceLines: Partial<Record<SnapPointPosition, DistanceLine>> = {};
			let horizontalDistanceLines: Partial<Record<SnapPointPosition, DistanceLine>> = {};
			let hasPerfectVerticalSnap = false;
			let hasPerfectHorizontalSnap = false;

			const groupRect = getGroupRect(nodes, getAbsoluteRect);

			if (groupRect.width < 3 || groupRect.height < 3) {
				return;
			}

			const groupSnapPoints = getGroupSnapPoints(groupRect, snapThreshold);

			groupSnapPoints.forEach(groupSnapPoint => {
				snapPoints.forEach(snapPoint => {
					// Vertical lines
					const x1 = groupSnapPoint.x;
					const x2 = snapPoint.x;
					const y1 = groupSnapPoint.y;
					const y2 = snapPoint.y;

					if (areEqualWithTolerance(x1, x2, 0.5)) {
						const diffY = Math.round(Math.abs(y1 - y2));

						if (diffY === 0) {
							hasPerfectHorizontalSnap = true;
						}

						if (
							groupSnapPoint.pos !== 'middle-left' &&
							groupSnapPoint.pos !== 'middle-right' &&
							snapPoint.pos !== 'middle-left' &&
							snapPoint.pos !== 'middle-right'
						) {
							const line = verticalDistanceLines[groupSnapPoint.pos];

							if (!line || diffY < line.distance) {
								verticalDistanceLines[groupSnapPoint.pos] = {
									points: [x1, y1, x2, y2],
									distance: diffY,
									orientation: 'vertical',
								};
								verticalGuidlines.add(x1);
							}
						}
					}

					// Horizontal lines
					if (areEqualWithTolerance(y1, y2, 0.5)) {
						const diffX = Math.round(Math.abs(x1 - x2));

						if (diffX === 0) {
							hasPerfectVerticalSnap = true;
						}

						if (
							groupSnapPoint.pos !== 'top-center' &&
							groupSnapPoint.pos !== 'bottom-center' &&
							snapPoint.pos !== 'top-center' &&
							snapPoint.pos !== 'bottom-center'
						) {
							const line = horizontalDistanceLines[groupSnapPoint.pos];

							if (!line || diffX < line.distance) {
								horizontalDistanceLines[groupSnapPoint.pos] = {
									points: [x1, y1, x2, y2],
									distance: diffX,
									orientation: 'horizontal',
								};
								horizontalGuidlines.add(y1);
							}
						}
					}
				});
			});

			// Удаляем линии расстояния, идущие в одном направлении к одной и той же точке
			if (!hasPerfectHorizontalSnap) {
				verticalPair.forEach(pair => {
					const line1 = verticalDistanceLines[pair[0]];
					const line2 = verticalDistanceLines[pair[1]];

					if (line1 && line2 && line1.points[3] === line2.points[3]) {
						delete verticalDistanceLines[line1.distance <= line2.distance ? pair[1] : pair[0]];
					}
				});

				Object.values(verticalDistanceLines).forEach(line => {
					if (line.distance === 0) {
						return;
					}

					distanceLines.push(line);
				});
			}

			if (!hasPerfectVerticalSnap) {
				horizontalPair.forEach(pair => {
					const line1 = horizontalDistanceLines[pair[0]];
					const line2 = horizontalDistanceLines[pair[1]];

					if (line1 && line2 && line1.points[2] === line2.points[2]) {
						delete horizontalDistanceLines[line1.distance <= line2.distance ? pair[1] : pair[0]];
					}
				});

				Object.values(horizontalDistanceLines).forEach(line => {
					if (line.distance === 0) {
						return;
					}

					distanceLines.push(line);
				});
			}
		}

		if (viewportPoint) {
			const point = invertPointToStage(viewportPoint);

			let verticalDistanceLines: Partial<Record<VerticalLineDirection, DistanceLine>> = {};
			let horizontalDistanceLines: Partial<Record<HorizontalLineDirection, DistanceLine>> = {};
			let hasPerfectVerticalSnap = false;
			let hasPerfectHorizontalSnap = false;

			snapPoints.forEach(snapPoint => {
				const x1 = point.x;
				const x2 = snapPoint.x;
				const y1 = point.y;
				const y2 = snapPoint.y;

				// Vertical lines
				if (areEqualWithTolerance(x1, x2, 0.5)) {
					const diff = Math.round(Math.abs(y1 - y2));

					if (diff === 0) {
						hasPerfectHorizontalSnap = true;
					}

					if (snapPoint.pos !== 'middle-left' && snapPoint.pos !== 'middle-right') {
						const direction: VerticalLineDirection = y1 > y2 ? 'down' : 'up';
						const line = verticalDistanceLines[direction];

						if (!line || diff < line.distance) {
							verticalDistanceLines[direction] = {
								points: [x1, y1, x2, y2],
								distance: diff,
								orientation: 'vertical',
							};
							verticalGuidlines.add(x1);
						}
					}
				}

				// Horizontal lines
				if (areEqualWithTolerance(y1, y2, 0.5)) {
					const diff = Math.round(Math.abs(x1 - x2));

					if (diff === 0) {
						hasPerfectVerticalSnap = true;
					}

					if (snapPoint.pos !== 'top-center' && snapPoint.pos !== 'bottom-center') {
						const direction: HorizontalLineDirection = x1 > x2 ? 'left' : 'right';
						const line = horizontalDistanceLines[direction];

						if (!line || diff < line.distance) {
							horizontalDistanceLines[direction] = {
								points: [x1, y1, x2, y2],
								distance: diff,
								orientation: 'horizontal',
							};
							horizontalGuidlines.add(y1);
						}
					}
				}
			});

			if (!hasPerfectHorizontalSnap) {
				Object.values(verticalDistanceLines).forEach(line => {
					if (line.distance === 0) {
						return;
					}

					distanceLines.push(line);
				});
			}

			if (!hasPerfectVerticalSnap) {
				Object.values(horizontalDistanceLines).forEach(line => {
					if (line.distance === 0) {
						return;
					}

					distanceLines.push(line);
				});
			}
		}

		const width = stageRef.current?.width() || 0;
		const height = stageRef.current?.height() || 0;

		const minPoint = invertPointToStage({ x: 0, y: 0 });
		const maxPoint = invertPointToStage({ x: width, y: height });

		verticalGuidlines.forEach(x => {
			guidlines.push({ points: [x, minPoint.y, x, maxPoint.y] });
		});
		horizontalGuidlines.forEach(y => {
			guidlines.push({ points: [minPoint.x, y, maxPoint.x, y] });
		});

		setDistanceLines(distanceLines);
		setGuidlines(guidlines);
	}

	return { clearGuidelines, updateGuidelines };
}
