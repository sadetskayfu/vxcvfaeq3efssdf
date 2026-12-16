import type { ExpandedPoint, Point } from './types';

export function getVertices(points: ExpandedPoint[]): Point[] {
	const vertices: Point[] = [];

	points.forEach(point => {
		if (point.vertex) {
			vertices.push({ x: point.x, y: point.y });
		}
	});

	return vertices;
}
