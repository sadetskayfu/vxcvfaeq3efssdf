import { isNodeInViewport } from '../nodes';
import { isCenterPointsDisabled } from './is-center-points-disabled';
import { isNodeValidToSnap } from './is-node-valid-to-snap';
import type { Rect } from '../../types';
import type { SnapPoints } from './types';
import type Konva from 'konva';

export function getSnapPoints(
	nodes: Konva.Node[],
	stage: Konva.Stage,
	getAbsoluteRect: (rect: Rect) => Rect,
	snapThreshold: number
): SnapPoints {
	const verticalPoints: number[] = [];
	const horizontalPoints: number[] = [];

	nodes.forEach(node => {
		if (!isNodeValidToSnap(node)) {
			return;
		}

		const clientRect = node.getClientRect({ skipShadow: true });

		if (!isNodeInViewport(clientRect, stage.width(), stage.height())) {
			return;
		}

		const rect = getAbsoluteRect(clientRect);

		verticalPoints.push(rect.x, rect.x + rect.width);
		horizontalPoints.push(rect.y, rect.y + rect.height);

		if (!isCenterPointsDisabled(rect, 'left', snapThreshold)) {
			horizontalPoints.push(rect.y + rect.height / 2);
		}

		if (!isCenterPointsDisabled(rect, 'top', snapThreshold)) {
			verticalPoints.push(rect.x + rect.width / 2);
		}
	});

	return {
		vertical: [...new Set(verticalPoints)],
		horizontal: [...new Set(horizontalPoints)],
	};
}
