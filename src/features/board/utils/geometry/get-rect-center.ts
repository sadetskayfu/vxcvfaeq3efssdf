import type { Position, Rect } from '../../types';

export function getRectCenter(rect: Rect): Position {
	return {
		x: rect.x + rect.width / 2,
		y: rect.y + rect.height / 2,
	};
}
