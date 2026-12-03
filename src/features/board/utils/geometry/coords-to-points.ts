export function coordsToPoints(cords: number[]) {
	const pts: { x: number; y: number }[] = [];

	for (let i = 0; i < cords.length; i += 2) {
		pts.push({ x: cords[i], y: cords[i + 1] });
	}

	return pts;
}
