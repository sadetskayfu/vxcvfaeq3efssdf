import { MIN_SHAPE_SIZE } from '../model';

export function adjustFigureSize({
	width,
	height,
	strokeWidth,
}: {
	width: number;
	height: number;
	strokeWidth: number;
}) {
	const minSize = MIN_SHAPE_SIZE + strokeWidth * 2;

	return {
		width: Math.max(width, minSize),
		height: Math.max(height, minSize),
	};
}
