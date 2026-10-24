export function cmToPx(cm: number, dpi: number = 96) {
	return (cm / 2.54) * dpi;
}
