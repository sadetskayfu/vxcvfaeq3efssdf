import type { Rect } from '../types';
import type Konva from 'konva';

export function isNodeVisible(rect: Rect, stage: Konva.Stage) {
	const stageWidth = stage.width();
	const stageHeight = stage.height();

	return (
		rect.x + rect.width > 0 &&
		rect.y + rect.height > 0 &&
		rect.x < stageWidth &&
		rect.y < stageHeight
	);
}
