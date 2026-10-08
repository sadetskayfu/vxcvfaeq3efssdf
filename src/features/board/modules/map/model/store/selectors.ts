import { atom } from 'jotai';
import { MIN_PAN_AREA, PAN_AREA_PADDING } from '../constants';
import { expandRect, getRectsBounds } from '../helpers';
import { nodeRectsAtom } from './state';
import type { Rect } from '@/features/board/types';

/**
 * Bounding box of the outermost shapes. `null` while the board has no
 * measurable nodes.
 */
export const contentBoundsAtom = atom<Rect | null>(get => {
	const nodeRects = get(nodeRectsAtom);

	return getRectsBounds(Object.values(nodeRects));
});

/**
 * The whole area available for moving the board: the outermost shapes plus a
 * padding, and never smaller than `MIN_PAN_AREA`.
 */
export const panAreaAtom = atom<Rect>(get => {
	const contentBounds = get(contentBoundsAtom);

	if (!contentBounds) {
		return MIN_PAN_AREA;
	}

	return (
		getRectsBounds([expandRect(contentBounds, PAN_AREA_PADDING), MIN_PAN_AREA]) ?? MIN_PAN_AREA
	);
});
