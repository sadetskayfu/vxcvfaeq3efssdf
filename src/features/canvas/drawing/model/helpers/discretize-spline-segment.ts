export function discretizeSplineSegment(
	p0x: number,
	p0y: number,
	p1x: number,
	p1y: number,
	p2x: number,
	p2y: number,
	p3x: number,
	p3y: number,
	tension: number,
): number[] {
	const m1x = (1 - tension) * (p2x - p0x);
	const m1y = (1 - tension) * (p2y - p0y);
	const m2x = (1 - tension) * (p3x - p1x);
	const m2y = (1 - tension) * (p3y - p1y);

	const segLen = Math.hypot(p2x - p1x, p2y - p1y);

	const steps = Math.max(2, Math.round(segLen / 1.5));
	const points: number[] = [];

	for (let step = 0; step <= steps; step++) {
		const t = step / steps;
		const t2 = t * t;
		const t3 = t2 * t;

		const h1 = 2 * t3 - 3 * t2 + 1;
		const h2 = t3 - 2 * t2 + t;
		const h3 = -2 * t3 + 3 * t2;
		const h4 = t3 - t2;

		const x = h1 * p1x + h2 * m1x + h3 * p2x + h4 * m2x;
		const y = h1 * p1y + h2 * m1y + h3 * p2y + h4 * m2y;

		points.push(x, y);
	}

	return points;
}
