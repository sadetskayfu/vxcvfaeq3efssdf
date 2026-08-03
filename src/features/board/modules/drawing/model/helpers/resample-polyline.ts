export function resamplePolyline(
	points: number[],
	step: number
): { points: number[]; segmentIndices: number[] } {
	const pts: { x: number; y: number }[] = [];

	for (let i = 0; i < points.length; i += 2) {
		pts.push({ x: points[i], y: points[i + 1] });
	}

	const cumLengths: number[] = [0];

	for (let i = 1; i < pts.length; i++) {
		const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
		cumLengths.push(cumLengths[i - 1] + d);
	}

	const resampled: number[] = [];
	const segmentIndices: number[] = [];

	resampled.push(pts[0].x, pts[0].y);
	segmentIndices.push(0);

	let currentDist = step;
	let segIdx = 0;

	while (currentDist < cumLengths[cumLengths.length - 1]) {
		while (segIdx < cumLengths.length - 2 && cumLengths[segIdx + 1] < currentDist) {
			segIdx++;
		}

		const segStart = cumLengths[segIdx];
		const segEnd = cumLengths[segIdx + 1];
		const t = (currentDist - segStart) / (segEnd - segStart);
		const x = pts[segIdx].x + t * (pts[segIdx + 1].x - pts[segIdx].x);
		const y = pts[segIdx].y + t * (pts[segIdx + 1].y - pts[segIdx].y);

		resampled.push(x, y);
		segmentIndices.push(segIdx);

		currentDist += step;
	}

	const lastIdx = pts.length - 1;
	if (
		Math.hypot(
			pts[lastIdx].x - resampled[resampled.length - 2],
			pts[lastIdx].y - resampled[resampled.length - 1]
		) > 1e-9
	) {
		resampled.push(pts[lastIdx].x, pts[lastIdx].y);
		segmentIndices.push(lastIdx - 1);
	}

	return { points: resampled, segmentIndices };
}
