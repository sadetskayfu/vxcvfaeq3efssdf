import { isLineNode } from '../helpers/is-line-node';
import { isNodeVisible } from '../helpers/is-node-visible';
import { isNodeValidToSnap } from './is-node-valid-to-snap';
import type { Rect } from '../types';
import type { SnapPoints } from './types';
import type Konva from 'konva';

export function getSnapPoints(
	nodes: Konva.Node[],
	stage: Konva.Stage,
	getAbsoluteRect: (rect: Rect) => Rect
): SnapPoints {
	const verticalPoints: number[] = [];
	const horizontalPoints: number[] = [];

	nodes.forEach(node => {
		if (!isNodeValidToSnap(node)) {
			return;
		}

		const clientRect = node.getClientRect();

		if (!isNodeVisible(clientRect, stage)) {
			return;
		}

		if (isLineNode(node)) {
			const points = node.points();

			for (let i = 0; i < points.length; i += 2) {
				horizontalPoints.push(points[i + 1]);
				verticalPoints.push(points[i]);
			}
		} else {
			const rect = getAbsoluteRect(clientRect);

			verticalPoints.push(rect.x, rect.x + rect.width, rect.x + rect.width / 2);
			horizontalPoints.push(rect.y, rect.y + rect.height, rect.y + rect.height / 2);
		}
	});

	return {
		vertical: [...new Set(verticalPoints)],
		horizontal: [...new Set(horizontalPoints)],
	};
}
