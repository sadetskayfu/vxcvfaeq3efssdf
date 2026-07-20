export function applyOpacityToColor(rgb: string, opacity: number) {
	const match = rgb.match(/\d+/g);

	if (!match || match.length < 3) {
		return rgb;
	}

	const [r, g, b] = match.slice(0, 3).map(Number);

	return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}
