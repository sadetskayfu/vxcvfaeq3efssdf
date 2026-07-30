const MIN_SIZE = 5;

export function checkShapeMinSize(width: number, height: number, borderWidth: number) {
	const minSize = Math.max(MIN_SIZE, borderWidth * 2);

	return {
		width: Math.max(width, minSize),
		height: Math.max(height, minSize),
	};
}
