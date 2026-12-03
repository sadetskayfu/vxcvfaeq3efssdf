export function isNumbersEqual(a: number, b: number, tolerance: number = 0) {
	return Math.abs(a - b) <= tolerance;
}
