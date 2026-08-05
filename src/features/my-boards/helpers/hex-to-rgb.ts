export function hexToRgb(hex: string) {
	let cleanHex = hex.replace(/^#/, '');

	if (cleanHex.length === 3) {
		cleanHex = cleanHex
			.split('')
			.map(ch => ch + ch)
			.join('');
	}

	const hexRegex = /^[0-9A-Fa-f]{6}$/;

	if (!hexRegex.test(cleanHex)) {
		return hex;
	}

	const r = parseInt(cleanHex.substring(0, 2), 16);
	const g = parseInt(cleanHex.substring(2, 4), 16);
	const b = parseInt(cleanHex.substring(4, 6), 16);

	return `rgb(${r}, ${g}, ${b})`;
}
