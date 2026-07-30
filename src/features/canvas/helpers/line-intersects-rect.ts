function segmentsIntersect(
	ax: number,
	ay: number,
	bx: number,
	by: number,
	cx: number,
	cy: number,
	dx: number,
	dy: number
): boolean {
	function cross(px: number, py: number, qx: number, qy: number, rx: number, ry: number) {
		return (qx - px) * (ry - py) - (qy - py) * (rx - px);
	}
	const d1 = cross(cx, cy, dx, dy, ax, ay);
	const d2 = cross(cx, cy, dx, dy, bx, by);
	const d3 = cross(ax, ay, bx, by, cx, cy);
	const d4 = cross(ax, ay, bx, by, dx, dy);
	return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

function segmentIntersectsRect(
	ax: number,
	ay: number,
	bx: number,
	by: number,
	rect: { x1: number; y1: number; x2: number; y2: number }
): boolean {
	// Быстрый выход: bounding box отрезка не пересекается с rect
	if (
		Math.max(ax, bx) < rect.x1 ||
		Math.min(ax, bx) > rect.x2 ||
		Math.max(ay, by) < rect.y1 ||
		Math.min(ay, by) > rect.y2
	) {
		return false;
	}

	// Проверка вхождения концов
	function inside(x: number, y: number) {
		return x >= rect.x1 && x <= rect.x2 && y >= rect.y1 && y <= rect.y2;
	}
	if (inside(ax, ay) || inside(bx, by)) return true;

	// Проверка пересечения с каждой стороной прямоугольника
	const rectLines: [number, number, number, number][] = [
		[rect.x1, rect.y1, rect.x2, rect.y1], // верхняя
		[rect.x2, rect.y1, rect.x2, rect.y2], // правая
		[rect.x2, rect.y2, rect.x1, rect.y2], // нижняя
		[rect.x1, rect.y2, rect.x1, rect.y1], // левая
	];

	for (const [cx1, cy1, cx2, cy2] of rectLines) {
		if (segmentsIntersect(ax, ay, bx, by, cx1, cy1, cx2, cy2)) {
			return true;
		}
	}
	return false;
}

export function lineIntersectsRect(
	points: number[],
	rect: { x1: number; y1: number; x2: number; y2: number }
): boolean {
	if (points.length < 4) return false;
	
	for (let i = 0; i < points.length - 2; i += 2) {
		if (segmentIntersectsRect(points[i], points[i + 1], points[i + 2], points[i + 3], rect)) {
			return true;
		}
	}
	return false;
}
