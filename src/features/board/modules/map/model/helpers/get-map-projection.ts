import type { Position, Rect } from '@/features/board/types';

export type MapProjection = {
	scale: number;
	toMap: (point: Position) => Position;
	toWorld: (point: Position) => Position;
	toMapRect: (rect: Rect) => Rect;
};

/**
 * Fits `bounds` into a `width` x `height` box, preserving the aspect ratio and
 * centring the leftover space. `toMap` and `toWorld` are exact inverses, so the
 * same projection can be used both for drawing and for pointer input.
 */
export function getMapProjection({
	bounds,
	width,
	height,
	inset = 0,
}: {
	bounds: Rect;
	width: number;
	height: number;
	inset?: number;
}): MapProjection {
	const innerWidth = Math.max(width - inset * 2, 0);
	const innerHeight = Math.max(height - inset * 2, 0);

	const boundsWidth = Math.max(bounds.width, 1);
	const boundsHeight = Math.max(bounds.height, 1);

	const rawScale = Math.min(innerWidth / boundsWidth, innerHeight / boundsHeight);
	const scale = Number.isFinite(rawScale) && rawScale > 0 ? rawScale : 1;

	const offsetX = (width - bounds.width * scale) / 2;
	const offsetY = (height - bounds.height * scale) / 2;

	const toMap = (point: Position): Position => ({
		x: offsetX + (point.x - bounds.x) * scale,
		y: offsetY + (point.y - bounds.y) * scale,
	});

	const toWorld = (point: Position): Position => ({
		x: bounds.x + (point.x - offsetX) / scale,
		y: bounds.y + (point.y - offsetY) / scale,
	});

	const toMapRect = (rect: Rect): Rect => {
		const topLeft = toMap({ x: rect.x, y: rect.y });

		return {
			x: topLeft.x,
			y: topLeft.y,
			width: rect.width * scale,
			height: rect.height * scale,
		};
	};

	return { scale, toMap, toWorld, toMapRect };
}
