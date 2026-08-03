import type { Rect } from '../../types';

export function isCenterPointsDisabled(rect: Rect, side: 'left' | 'top', snapThreshold: number) {
	if (side === 'left' && rect.height <= snapThreshold) {
		return true;
	}
	if (side === 'top' && rect.width <= snapThreshold) {
		return true;
	}

	return false;
}
