import { getCubicPoint } from './get-cubic-point';
import { getSegments } from './get-segments';
import type { ExpandedPoint, Point } from './types';

export function expandPoints(points: Point[], tension: number): ExpandedPoint[] {
	if (points.length < 2) {
		return points.map(point => ({ ...point, vertex: true }));
	}

	const segments = getSegments(points, tension);
	const expandedPoints: ExpandedPoint[] = [];

	points.forEach((point, index) => {
		expandedPoints.push({ ...point, vertex: true });

		const segment = segments[index];

		if (segment) {
			const ghostPosition = getCubicPoint(segment, 0.5);

			expandedPoints.push({
				...ghostPosition,
				vertex: false,
			});
		}
	});

	return expandedPoints;
}
