import type { Rect } from '../../types';

export function getRectFromPoints(points: number[]): Rect {
	if (points.length < 2) {
		return { x: 0, y: 0, width: 0, height: 0 };
	}

    console.log('rect')

	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;

	for (let i = 0; i + 1 < points.length; i += 2) {
		const x = points[i];
		const y = points[i + 1];

		minX = Math.min(minX, x);
		minY = Math.min(minY, y);
		maxX = Math.max(maxX, x);
		maxY = Math.max(maxY, y);
	}

	return {
		x: minX,
		y: minY,
		width: maxX - minX,
		height: maxY - minY,
	};
}
