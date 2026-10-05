import type { Rect } from '@/features/board/types';

export function adjustRectToRatio(rect: Rect, ratio: number): Rect {
	const area = rect.width * rect.height;
	const newWidth = Math.sqrt(area * ratio);
	const newHeight = Math.sqrt(area / ratio);

	const centerX = rect.x + rect.width / 2;
	const centerY = rect.y + rect.height / 2;

	return {
		x: centerX - newWidth / 2,
		y: centerY - newHeight / 2,
		width: newWidth,
		height: newHeight,
	};
}
