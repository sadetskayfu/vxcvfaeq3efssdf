import type { Rect } from '../../types';

export function isRectsIntersect(a: Rect, b: Rect) {
	return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
