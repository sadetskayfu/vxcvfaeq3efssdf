import type { Rect } from '@/features/board/types';

export function isNodeInViewport(nodeRect: Rect, viewportWidth: number, viewportHeight: number) {
	return (
		nodeRect.x + nodeRect.width > 0 &&
		nodeRect.y + nodeRect.height > 0 &&
		nodeRect.x < viewportWidth &&
		nodeRect.y < viewportHeight
	);
}
