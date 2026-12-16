import type { CubicSegment, Point } from './types';

export function getCubicPoint(segment: CubicSegment, t: number): Point {
	const inverse = 1 - t;
	const startWeight = inverse * inverse * inverse;
	const firstWeight = 3 * inverse * inverse * t;
	const secondWeight = 3 * inverse * t * t;
	const endWeight = t * t * t;

	return {
		x:
			startWeight * segment.start.x +
			firstWeight * segment.firstControl.x +
			secondWeight * segment.secondControl.x +
			endWeight * segment.end.x,
		y:
			startWeight * segment.start.y +
			firstWeight * segment.firstControl.y +
			secondWeight * segment.secondControl.y +
			endWeight * segment.end.y,
	};
}
