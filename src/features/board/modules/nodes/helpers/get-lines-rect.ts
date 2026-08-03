import type { Rect } from '@/features/board/types';

export function getLinesRect(points: number[][], strokeWidth: number = 0): Rect {
	let minX = Infinity,
		minY = Infinity,
		maxX = -Infinity,
		maxY = -Infinity;

	points.forEach(points => {
		for (let i = 0; i < points.length; i += 2) {
			const x = points[i];
			const y = points[i + 1];

			if (x < minX) minX = x;
			if (y < minY) minY = y;
			if (x > maxX) maxX = x;
			if (y > maxY) maxY = y;
		}
	});

	if (!isFinite(minX)) {
		return { x: 0, y: 0, width: 0, height: 0 };
	}

	return {
		x: minX - strokeWidth / 2,
		y: minY - strokeWidth / 2,
		width: maxX - minX + strokeWidth,
		height: maxY - minY + strokeWidth,
	};
}
