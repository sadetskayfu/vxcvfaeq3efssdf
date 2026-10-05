import type { Rect } from '@/features/board/types';

export function isNodeVisible(rect: Rect, stageWidth: number, stageHeight: number) {
	return (
		rect.x + rect.width > 0 &&
		rect.y + rect.height > 0 &&
		rect.x < stageWidth &&
		rect.y < stageHeight
	);
}
