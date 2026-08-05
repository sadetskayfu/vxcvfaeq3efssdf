export function isValidHexColor(hex: string) {
	if (typeof hex !== 'string' || hex.trim() === '') {
		return false;
	}

	const clean = hex.slice(1);

	if (clean.length !== 3 && clean.length !== 6) {
		return false;
	}

	return /^[0-9A-Fa-f]{3,6}$/.test(clean);
}
