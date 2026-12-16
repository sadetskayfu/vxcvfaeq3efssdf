import { getCubicPoint } from "./get-cubic-point";
import { getSegments } from "./get-segments";
import type { Point } from "./types";

function getCubicExtremaParameters(p0: number, p1: number, p2: number, p3: number): number[] {
	// B'(t) / 3 = a t^2 + b t + c
	const a = -p0 + 3 * p1 - 3 * p2 + p3;
	const b = 2 * (p0 - 2 * p1 + p2);
	const c = p1 - p0;
	const parameters: number[] = [];

	if (Math.abs(a) < 1e-12) {
		if (Math.abs(b) > 1e-12) {
			parameters.push(-c / b);
		}
	} else {
		const discriminant = b * b - 4 * a * c;

		if (discriminant >= 0) {
			const root = Math.sqrt(discriminant);

			parameters.push((-b + root) / (2 * a), (-b - root) / (2 * a));
		}
	}

	return parameters.filter(parameter => parameter > 0 && parameter < 1);
}

export function getPointsBounds(
	points: Point[],
	tension: number
): { x: number; y: number; width: number; height: number } {
	const segments = getSegments(points, tension);

	if (segments.length === 0) {
		return { x: points[0]?.x ?? 0, y: points[0]?.y ?? 0, width: 0, height: 0 };
	}

	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;

	const include = (point: Point) => {
		minX = Math.min(minX, point.x);
		minY = Math.min(minY, point.y);
		maxX = Math.max(maxX, point.x);
		maxY = Math.max(maxY, point.y);
	};

	for (const segment of segments) {
		include(segment.start);
		include(segment.end);

		const parameters = [
			...getCubicExtremaParameters(
				segment.start.x,
				segment.firstControl.x,
				segment.secondControl.x,
				segment.end.x
			),
			...getCubicExtremaParameters(
				segment.start.y,
				segment.firstControl.y,
				segment.secondControl.y,
				segment.end.y
			),
		];

		parameters.forEach(parameter => include(getCubicPoint(segment, parameter)));
	}

	return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}