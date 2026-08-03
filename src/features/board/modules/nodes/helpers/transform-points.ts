export function transformPoints(points: number[]) {
	const pts: { x: number; y: number }[] = [];

	for (let i = 0; i < points.length; i += 2) {
		pts.push({ x: points[i], y: points[i + 1] });
	}

	return pts;
}
