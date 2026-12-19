/** Геометрия для ластика: отрезок следа против ломаных, многоугольников и прямоугольников. */

import type { Point } from './types';

const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y;
const cross = (a: Point, b: Point) => a.x * b.y - a.y * b.x;
const sub = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });

export function distancePointToSegment(point: Point, start: Point, end: Point): number {
	const segment = sub(end, start);
	const lengthSquared = dot(segment, segment);
	const t = lengthSquared > 0 ? Math.max(0, Math.min(1, dot(sub(point, start), segment) / lengthSquared)) : 0;

	return Math.hypot(point.x - (start.x + t * segment.x), point.y - (start.y + t * segment.y));
}

export function segmentsIntersect(a1: Point, a2: Point, b1: Point, b2: Point): boolean {
	const r = sub(a2, a1);
	const s = sub(b2, b1);
	const denominator = cross(r, s);
	const qp = sub(b1, a1);

	if (Math.abs(denominator) < 1e-12) {
		return false;
	}

	const t = cross(qp, s) / denominator;
	const u = cross(qp, r) / denominator;

	return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

export function distanceSegmentToSegment(a1: Point, a2: Point, b1: Point, b2: Point): number {
	if (segmentsIntersect(a1, a2, b1, b2)) {
		return 0;
	}

	return Math.min(
		distancePointToSegment(a1, b1, b2),
		distancePointToSegment(a2, b1, b2),
		distancePointToSegment(b1, a1, a2),
		distancePointToSegment(b2, a1, a2)
	);
}

/** Подходит ли отрезок к ломаной ближе `tolerance` (замкнутая — с ребром от последней к первой). */
export function isSegmentNearPolyline(
	start: Point,
	end: Point,
	polyline: readonly Point[],
	tolerance: number,
	closed = false
): boolean {
	if (polyline.length === 1) {
		return distancePointToSegment(polyline[0], start, end) <= tolerance;
	}

	const count = closed ? polyline.length : polyline.length - 1;

	for (let index = 0; index < count; index++) {
		const a = polyline[index];
		const b = polyline[(index + 1) % polyline.length];

		if (distanceSegmentToSegment(start, end, a, b) <= tolerance) {
			return true;
		}
	}

	return false;
}

/** Точка внутри многоугольника (правило чётности). */
export function isPointInPolygon(point: Point, polygon: readonly Point[]): boolean {
	let inside = false;

	for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
		const a = polygon[index];
		const b = polygon[previous];

		if (a.y > point.y !== b.y > point.y && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) {
			inside = !inside;
		}
	}

	return inside;
}

/** Углы прямоугольника, повёрнутого на `rotation` градусов вокруг левого верхнего угла (как у Konva). */
export function getRotatedRectCorners(
	x: number,
	y: number,
	width: number,
	height: number,
	rotation: number
): Point[] {
	const angle = (rotation * Math.PI) / 180;
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const corner = (dx: number, dy: number) => ({ x: x + dx * cos - dy * sin, y: y + dx * sin + dy * cos });

	return [corner(0, 0), corner(width, 0), corner(width, height), corner(0, height)];
}
