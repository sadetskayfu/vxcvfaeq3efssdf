export function getShapeTextPadding(shapeSize: number, shapeStrokeWidth: number, defaultPadding: number = 5) {
	return Math.min(shapeStrokeWidth + Math.max(shapeStrokeWidth, defaultPadding), shapeSize / 2);
}
