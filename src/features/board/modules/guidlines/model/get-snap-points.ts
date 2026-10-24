import { isNodeInViewport } from '../../nodes';
import { isCenterPointsDisabled, isNodeValidToSnap } from '../../snappable';
import type { SnapPoint } from './types';
import type { Rect } from '@/features/board/types';
import type Konva from 'konva';

export function getSnapPoints(
	nodes: Konva.Node[],
	stage: Konva.Stage,
	getAbsoluteRect: (rect: Rect) => Rect,
	snapThreshold: number
): SnapPoint[] {
	const snapPoints: SnapPoint[] = [];

	nodes.forEach(node => {
		if (!isNodeValidToSnap(node)) {
			return;
		}

		const clientRect = node.getClientRect({ skipShadow: true });

		if (!isNodeInViewport(clientRect, stage.width(), stage.height())) {
			return;
		}

		const rect = getAbsoluteRect(clientRect);

		snapPoints.push(
			{ pos: 'top-left', x: rect.x, y: rect.y },
			{ pos: 'top-right', x: rect.x + rect.width, y: rect.y },
			{ pos: 'bottom-left', x: rect.x, y: rect.y + rect.height },
			{ pos: 'bottom-right', x: rect.x + rect.width, y: rect.y + rect.height }
		);

		if (!isCenterPointsDisabled(rect, 'left', snapThreshold)) {
			snapPoints.push(
				{
					pos: 'middle-right',
					x: rect.x + rect.width,
					y: rect.y + rect.height / 2,
				},
				{
					pos: 'middle-left',
					x: rect.x,
					y: rect.y + rect.height / 2,
				}
			);
		}

		if (!isCenterPointsDisabled(rect, 'top', snapThreshold)) {
			snapPoints.push(
				{
					pos: 'top-center',
					x: rect.x + rect.width / 2,
					y: rect.y,
				},
				{
					pos: 'bottom-center',
					x: rect.x + rect.width / 2,
					y: rect.y + rect.height,
				}
			);
		}
	});

	return snapPoints;
}
