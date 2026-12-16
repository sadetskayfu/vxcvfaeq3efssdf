import { MIN_LINE_NODE_LENGTH } from '@/features/board/constants';
import type { Point } from './types';

export function applyMinDistanceBetweenPoints(point1: Point, point2: Point): Point[] {
	const diffX = point1.x - point2.x;
	const diffY = point1.y - point2.y;
	const squaredDistance = diffX * diffX + diffY * diffY;
	const squaredThreshold = MIN_LINE_NODE_LENGTH * MIN_LINE_NODE_LENGTH;

	if (squaredDistance > squaredThreshold) {
		return [point1, point2];
	}

	return [point1, { x: point1.x + MIN_LINE_NODE_LENGTH, y: point2.y }];
}
