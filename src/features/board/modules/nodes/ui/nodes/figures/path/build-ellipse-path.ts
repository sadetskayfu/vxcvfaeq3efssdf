import type { FigurePathBuilder } from './create-figure-path-builder';
import type { Shape } from 'konva/lib/Shape';

type CachedPath = {
	width: number;
	height: number;
	path: Path2D;
};

const cache = new WeakMap<Shape, CachedPath>();

export const buildEllipsePath: FigurePathBuilder = (shape: Shape) => {
	const width = shape.width();
	const height = shape.height();

	const cached = cache.get(shape);

	if (cached && cached.width === width && cached.height === height) {
		return cached.path;
	}

	const path = new Path2D();

	const cx = width / 2;
	const cy = height / 2;
	const rx = width / 2;
	const ry = height / 2;

	path.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);

	cache.set(shape, { path, width, height });

	return path;
};
