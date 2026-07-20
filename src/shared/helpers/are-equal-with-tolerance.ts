export function areEqualWithTolerance(a: number, b: number, tolerance: number = 1) {
	return Math.abs(a - b) <= tolerance;
}
