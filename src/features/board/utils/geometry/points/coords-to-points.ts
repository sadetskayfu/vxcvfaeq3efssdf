import type { Point } from './types';

export function coordsToPoints(cords: number[]) {
	const pts: Point[] = [];

	for (let i = 0; i < cords.length; i += 2) {
		pts.push({ x: cords[i], y: cords[i + 1] });
	}

	return pts;
}
