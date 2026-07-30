import { useAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { backgroundStore } from '../background';
import { boardStore } from '../board';
import { useCanvasContext } from '../canvas-context';
import { nodesStore } from '../nodes';
import { getGroupSnapPoints } from './get-group-snap-points';
import { getSnapPoints as getSnapPointsFn } from './get-snap-points';
import { getSnapThreshold } from './get-snap-threshold';
import { roundPosToGrid } from './round-pos-to-grid';
import type { Position, Rect } from '../types';
import type { SnapPoints } from './types';
import type Konva from 'konva';

export function useSnappable() {
	const [zoom] = useAtom(backgroundStore.zoomAtom);
	const [snapToGrid] = useAtom(boardStore.snapToGridAtom);
	const [snapToObject] = useAtom(boardStore.snapToObjectAtom);
	const [transformativeNodeIds] = useAtom(nodesStore.transformativeNodeIdsAtom);

	const { stageRef, nodeRefs, getAbsoluteRect, invertPointToStage, invertPointToViewport } =
		useCanvasContext();

	const SNAP_THRESHOLD = getSnapThreshold(zoom)

	function getSnapPoints(): SnapPoints | null {
		const stage = stageRef.current;
		const nodes = nodeRefs.current;

		if (!stage || !snapToObject) {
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

		return getSnapPointsFn(untransformativeNodes, stage, getAbsoluteRect);
	}

	const applyPointSnap = useStableCallback((clientPosition: Position) => {
		const position = invertPointToStage(clientPosition);
		const roundedPosToGrid = roundPosToGrid(position, SNAP_THRESHOLD, snapToGrid);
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

			if (diff < minDiffX && diff <= SNAP_THRESHOLD) {
				minDiffX = diff;
				newPosition.x = point;
			}
		});

		snapPoints.horizontal.forEach(point => {
			const diff = Math.abs(position.y - point);

			if (diff < minDiffY && diff <= SNAP_THRESHOLD) {
				minDiffY = diff;
				newPosition.y = point;
			}
		});

		return invertPointToViewport(newPosition);
	});

	const applyRectSnap = useStableCallback((clientPosition: Position, clientRect: Rect) => {
		const position = invertPointToStage(clientPosition);
		const roundedPosToGrid = roundPosToGrid(position, SNAP_THRESHOLD, snapToGrid);
		const snapPoints = getSnapPoints();

		if (!snapPoints) {
			return invertPointToViewport(roundedPosToGrid);
		}

		if (snapPoints.horizontal.length === 0 || snapPoints.vertical.length === 0) {
			return invertPointToViewport(roundedPosToGrid);
		}

		const rect = getAbsoluteRect(clientRect);
		const groupSnapPoints = getGroupSnapPoints(rect);

		const newPosition: Position = {
			x: roundedPosToGrid.x,
			y: roundedPosToGrid.y,
		};
		let minDiffX = Infinity;
		let minDiffY = Infinity;

		groupSnapPoints.forEach(groupSnapPoint => {
			snapPoints.vertical.forEach(snapPoint => {
				const diff = Math.abs(groupSnapPoint.x - snapPoint);

				if (diff < minDiffX && diff <= SNAP_THRESHOLD) {
					minDiffX = diff;
					newPosition.x = snapPoint + position.x - groupSnapPoint.x;
				}
			});
			snapPoints.horizontal.forEach(snapPoint => {
				const diff = Math.abs(groupSnapPoint.y - snapPoint);

				if (diff < minDiffY && diff <= SNAP_THRESHOLD) {
					minDiffY = diff;
					newPosition.y = snapPoint + position.y - groupSnapPoint.y;
				}
			});
		});

		return invertPointToViewport(newPosition);
	});

	return { applyPointSnap, applyRectSnap };
}
