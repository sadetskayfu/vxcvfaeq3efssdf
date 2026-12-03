import type { Rect } from '../../types';

export function isRectContainsRect(outer: Rect, inner: Rect) {
	return (
		inner.x >= outer.x &&
		inner.y >= outer.y &&
		inner.x + inner.width <= outer.x + outer.width &&
		inner.y + inner.height <= outer.y + outer.height
	);
}
