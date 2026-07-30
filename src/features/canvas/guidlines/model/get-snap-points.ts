import { isNodeVisible } from '../../helpers/is-node-visible';
import { isNodeValidToSnap } from '../../snappable';
import type { Rect } from '../../types';
import type { SnapPoint } from './types';
import type Konva from 'konva';

export function getSnapPoints(
	nodes: Konva.Node[],
	stage: Konva.Stage,
	getAbsoluteRect: (rect: Rect) => Rect
): SnapPoint[] {
	const snapPoints: SnapPoint[] = [];

	nodes.forEach(node => {
		if (!isNodeValidToSnap(node)) {
			return;
		}

		const clientRect = node.getClientRect();

		if (!isNodeVisible(clientRect, stage)) {
			return;
		}

		const rect = getAbsoluteRect(clientRect);

		snapPoints.push(
			{ pos: 'top-left', x: rect.x, y: rect.y },
			{ pos: 'top-center', x: rect.x + rect.width / 2, y: rect.y },
			{ pos: 'top-right', x: rect.x + rect.width, y: rect.y },
			{ pos: 'middle-left', x: rect.x, y: rect.y + rect.height / 2 },
			{ pos: 'middle-right', x: rect.x + rect.width, y: rect.y + rect.height / 2 },
			{ pos: 'bottom-left', x: rect.x, y: rect.y + rect.height },
			{ pos: 'bottom-center', x: rect.x + rect.width / 2, y: rect.y + rect.height },
			{ pos: 'bottom-right', x: rect.x + rect.width, y: rect.y + rect.height }
		);
	});

	return snapPoints;
}
