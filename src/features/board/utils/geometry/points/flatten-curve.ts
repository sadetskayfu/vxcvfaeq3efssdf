import { getCubicPoint } from './get-cubic-point';
import { getSegments } from './get-segments';
import type { Point } from './types';

/** Ломаная вдоль кривой: для попадания, пересечений и подсветки. */
export function flattenCurve(points: Point[], tension: number, stepsPerSegment = 16): Point[] {
	const segments = getSegments(points, tension);

	if (segments.length === 0) {
		return [...points];
	}

	const flattened: Point[] = [{ ...segments[0].start }];

	for (const segment of segments) {
		for (let step = 1; step <= stepsPerSegment; step++) {
			flattened.push(getCubicPoint(segment, step / stepsPerSegment));
		}
	}

	return flattened;
}
