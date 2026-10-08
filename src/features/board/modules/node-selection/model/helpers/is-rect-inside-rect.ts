import type { Rect } from '@/features/board/types';

/**
 * `inner` lies inside `outer` completely — touching an edge still counts.
 */
export function isRectInsideRect(inner: Rect, outer: Rect): boolean {
	return (
		inner.x >= outer.x &&
		inner.y >= outer.y &&
		inner.x + inner.width <= outer.x + outer.width &&
		inner.y + inner.height <= outer.y + outer.height
	);
}
