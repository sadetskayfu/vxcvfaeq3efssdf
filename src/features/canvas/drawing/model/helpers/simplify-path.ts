import type { Point } from '@/features/canvas/types';

const ANGLE_THRESHOLD_RAD = 30;

function isSharpCorner(
	p0: Point,
	p1: Point,
	p2: Point,
	minEdgeLength: number,
	angleThresholdRad: number
): boolean {
	const dx1 = p1.x - p0.x;
	const dy1 = p1.y - p0.y;
	const len1 = Math.hypot(dx1, dy1);
	if (len1 < minEdgeLength) return false;

	const dx2 = p2.x - p1.x;
	const dy2 = p2.y - p1.y;
	const len2 = Math.hypot(dx2, dy2);
	if (len2 < minEdgeLength) return false;

	// cross = |AB × BC|, произведение длин * |sin θ|
	const cross = Math.abs(dx1 * dy2 - dy1 * dx2);
	const sinAngleDeviation = cross / (len1 * len2); // sin отклонения от прямого направления

	return sinAngleDeviation > Math.sin(angleThresholdRad);
}

function perpendicularDistance(point: Point, lineStart: Point, lineEnd: Point): number {
	const dx = lineEnd.x - lineStart.x;
	const dy = lineEnd.y - lineStart.y;
	const segmentLength = Math.hypot(dx, dy);

	if (segmentLength === 0) {
		return Math.hypot(point.x - lineStart.x, point.y - lineStart.y);
	}

	const projectionFactor =
		((point.x - lineStart.x) * dx + (point.y - lineStart.y) * dy) / (segmentLength * segmentLength);
	const clampedFactor = Math.max(0, Math.min(1, projectionFactor));

	const closestPoint = {
		x: lineStart.x + clampedFactor * dx,
		y: lineStart.y + clampedFactor * dy,
	};

	return Math.hypot(point.x - closestPoint.x, point.y - closestPoint.y);
}

function douglasPeucker(points: Point[], tolerance: number): Point[] {
	if (points.length <= 2) {
		return points;
	}

	let maxDist = 0;
	let maxIndex = 0;

	const firstPoint = points[0];
	const lastPoint = points[points.length - 1];

	for (let i = 1; i < points.length - 1; i++) {
		const distToPrev = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
		const distToNext = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
		if (distToPrev === 0 || distToNext === 0) {
			// Это дубликат, принудительно оставляем эту точку (разрыв)
			maxDist = tolerance + 1;
			maxIndex = i;
			break;
		}

		if (
			isSharpCorner(points[i - 1], points[i], points[i + 1], tolerance * 2, ANGLE_THRESHOLD_RAD)
		) {
			maxDist = tolerance + 1; // гарантированно больше tolerance
			maxIndex = i;
			break;
		}

		const dist = perpendicularDistance(points[i], firstPoint, lastPoint);

		if (dist > maxDist) {
			maxDist = dist;
			maxIndex = i;
		}
	}

	if (maxDist > tolerance) {
		const left = douglasPeucker(points.slice(0, maxIndex + 1), tolerance);
		const right = douglasPeucker(points.slice(maxIndex), tolerance);
		return left.slice(0, -1).concat(right);
	} else {
		return [firstPoint, lastPoint];
	}
}

export function simplifyPath(points: number[], tolerance: number): number[] {
	if (points.length <= 4) {
		return points;
	}

	const pts: Point[] = [];

	for (let i = 0; i < points.length; i += 2) {
		pts.push({ x: points[i], y: points[i + 1] });
	}

	const simplified = douglasPeucker(pts, tolerance);

	const result: number[] = [];

	simplified.forEach(point => result.push(point.x, point.y));

	return result;
}
