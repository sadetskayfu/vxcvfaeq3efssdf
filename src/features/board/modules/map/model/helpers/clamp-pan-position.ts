import { clamp } from '@/shared/helpers';
import type { Position, Rect } from '@/features/board/types';

type AxisParams = {
	offset: number;
	zoom: number;
	viewportSize: number;
	min: number;
	max: number;
};

/**
 * Keeps the visible part of the board inside `[min, max]`.
 * When the whole area already fits into the viewport there is nothing to pan,
 * so the area gets centred instead.
 */
function clampPanOffset({ offset, zoom, viewportSize, min, max }: AxisParams): number {
	if (!Number.isFinite(offset) || !Number.isFinite(zoom) || zoom <= 0 || viewportSize <= 0) {
		return offset;
	}

	const areaSize = max - min;

	if (!Number.isFinite(areaSize) || areaSize <= 0) {
		return offset;
	}

	const visibleSize = viewportSize / zoom;

	if (visibleSize >= areaSize) {
		return (viewportSize - areaSize * zoom) / 2 - min * zoom;
	}

	return clamp(offset, viewportSize - max * zoom, -min * zoom);
}

/**
 * Limits the board translation so that the viewport can never leave `bounds`.
 * Works for any zoom, so it stays correct while zooming and while the board
 * is still animating.
 */
export function clampPanPosition({
	position,
	zoom,
	viewportWidth,
	viewportHeight,
	bounds,
}: {
	position: Position;
	zoom: number;
	viewportWidth: number;
	viewportHeight: number;
	bounds: Rect;
}): Position {
	const x = clampPanOffset({
		offset: position.x,
		zoom,
		viewportSize: viewportWidth,
		min: bounds.x,
		max: bounds.x + bounds.width,
	});

	const y = clampPanOffset({
		offset: position.y,
		zoom,
		viewportSize: viewportHeight,
		min: bounds.y,
		max: bounds.y + bounds.height,
	});

	if (x === position.x && y === position.y) {
		return position;
	}

	return { x, y };
}
