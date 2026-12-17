import type { Rect } from '../../types';

export function isFiniteRect(rect: Rect) {
	return (
		Number.isFinite(rect.x) &&
		Number.isFinite(rect.y) &&
		Number.isFinite(rect.width) &&
		Number.isFinite(rect.height)
	);
}
