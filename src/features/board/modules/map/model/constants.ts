import type { Rect } from '@/features/board/types';

/**
 * Padding added around the outermost shapes, in board (world) units.
 * It gives a little breathing room before the board hits its pan limit.
 */
export const PAN_AREA_PADDING = 1920;

/**
 * The pan area is never smaller than this rect, so an empty (or nearly empty)
 * board still has a comfortable area to move around in.
 */
export const MIN_PAN_AREA: Rect = {
	x: -1920,
	y: -1920,
	width: 5760,
	height: 5760,
};

export const MAP_WIDTH = 224;
export const MAP_HEIGHT = 224;
export const MAP_INSET = 4;
