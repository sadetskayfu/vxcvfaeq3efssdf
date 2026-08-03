import type { Rect } from '@/features/board/types';
import type Konva from 'konva';

export function isNodeVisible(rect: Rect, stage: Konva.Stage) {
	return (
		rect.x + rect.width > 0 &&
		rect.y + rect.height > 0 &&
		rect.x < stage.width() &&
		rect.y < stage.height()
	);
}
