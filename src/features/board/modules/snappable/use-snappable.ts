import { useAtomValue } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardContext } from '../../board-context';
import { boardStore } from '../../model';
import { backgroundStore } from '../background';
import { nodesStore } from '../nodes';
import { getGroupSnapPoints } from './get-group-snap-points';
import { getSnapPoints as getSnapPointsFn } from './get-snap-points';
import { getSnapThreshold } from './get-snap-threshold';
import { roundPosToGrid } from './round-pos-to-grid';
import type { Position, Rect } from '../../types';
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

	const applyPointSnap = useStableCallback((clientPosition: Position) => {
		const position = invertPointToStage(clientPosition);
		const roundedPosToGrid = roundPosToGrid(position, snapThreshold, boardSettings.snapToGrid);
		const snapPoints = getSnapPoints();

		if (!snapPoints) {
			return invertPointToViewport(roundedPosToGrid);
		}

		if (snapPoints.horizontal.length === 0 || snapPoints.vertical.length === 0) {
			return invertPointToViewport(roundedPosToGrid);
		}

		const newPosition: Position = {
			x: roundedPosToGrid.x,
			y: roundedPosToGrid.y,
		};
		let minDiffX = Infinity;
		let minDiffY = Infinity;

		snapPoints.vertical.forEach(point => {
			const diff = Math.abs(position.x - point);

			if (diff < minDiffX && diff <= snapThreshold) {
				minDiffX = diff;
				newPosition.x = point;
			}
		});

		snapPoints.horizontal.forEach(point => {
			const diff = Math.abs(position.y - point);

			if (diff < minDiffY && diff <= snapThreshold) {
				minDiffY = diff;
				newPosition.y = point;
			}
		});

		return invertPointToViewport(newPosition);
	});

	const applyRectSnap = useStableCallback((clientPosition: Position, clientRect: Rect) => {
		const position = invertPointToStage(clientPosition);
		const roundedPosToGrid = roundPosToGrid(position, snapThreshold, boardSettings.snapToGrid);
		const snapPoints = getSnapPoints();

		if (!snapPoints) {
			return invertPointToViewport(roundedPosToGrid);
		}

		if (snapPoints.horizontal.length === 0 || snapPoints.vertical.length === 0) {
			return invertPointToViewport(roundedPosToGrid);
		}

		const rect = getAbsoluteRect(clientRect);

		if (rect.height < 3 || rect.width < 3) {
			return invertPointToViewport(roundedPosToGrid);
		}

		const groupSnapPoints = getGroupSnapPoints(rect, snapThreshold);

		const newPosition: Position = {
			x: roundedPosToGrid.x,
			y: roundedPosToGrid.y,
		};
		let minDiffX = Infinity;
		let minDiffY = Infinity;

		groupSnapPoints.forEach(groupSnapPoint => {
			snapPoints.vertical.forEach(snapPoint => {
				const diff = Math.abs(groupSnapPoint.x - snapPoint);

				if (diff < minDiffX && diff <= snapThreshold) {
					minDiffX = diff;
					newPosition.x = snapPoint + position.x - groupSnapPoint.x;
				}
			});
			snapPoints.horizontal.forEach(snapPoint => {
				const diff = Math.abs(groupSnapPoint.y - snapPoint);

				if (diff < minDiffY && diff <= snapThreshold) {
					minDiffY = diff;
					newPosition.y = snapPoint + position.y - groupSnapPoint.y;
				}
			});
		});

		return invertPointToViewport(newPosition);
	});

	return { applyPointSnap, applyRectSnap };
}
