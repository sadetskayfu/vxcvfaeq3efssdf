import type { Rect } from '@/features/board/types';

function isFiniteRect(rect: Rect) {
	return (
		Number.isFinite(rect.x) &&
		Number.isFinite(rect.y) &&
		Number.isFinite(rect.width) &&
		Number.isFinite(rect.height)
	);
}

/**
 * Bounding box of every passed rect — the outermost shapes define the board limits.
 * Returns `null` when there is nothing to bound.
 */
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
