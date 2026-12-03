import { isFiniteRect } from './is-finite-rect';
import type { Rect } from '../../types';

export function getRectsBounds(rects: Rect[]): Rect | null {
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	let hasRect = false;

	rects.forEach(rect => {
		if (!isFiniteRect(rect)) {
			return;
		}

		hasRect = true;

		minX = Math.min(minX, rect.x);
		minY = Math.min(minY, rect.y);
		maxX = Math.max(maxX, rect.x + rect.width);
		maxY = Math.max(maxY, rect.y + rect.height);
	});

	if (!hasRect) {
		return null;
	}

	return {
		x: minX,
		y: minY,
		width: maxX - minX,
		height: maxY - minY,
	};
}
