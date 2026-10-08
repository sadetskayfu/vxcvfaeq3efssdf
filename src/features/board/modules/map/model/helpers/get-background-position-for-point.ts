import type { Position } from '@/features/board/types';

/**
 * Board translation that puts the given board point into the middle of the screen.
 */
export function getBackgroundPositionForPoint({
	point,
	zoom,
	viewportWidth,
	viewportHeight,
}: {
	point: Position;
	zoom: number;
	viewportWidth: number;
	viewportHeight: number;
}): Position {
	return {
		x: viewportWidth / 2 - point.x * zoom,
		y: viewportHeight / 2 - point.y * zoom,
	};
}
