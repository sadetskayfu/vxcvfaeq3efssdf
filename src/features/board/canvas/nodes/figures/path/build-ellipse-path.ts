import type { FigurePathBuilder } from './create-figure-path-builder';
import type { PathSink } from './path-sink';
import type { Shape } from 'konva/lib/Shape';

type CachedPath = {
	width: number;
	height: number;
	path: Path2D;
};

const cache = new WeakMap<Shape, CachedPath>();

function buildEllipseOutline(sink: PathSink, width: number, height: number) {
	const cx = width / 2;
	const cy = height / 2;
	const rx = width / 2;
	const ry = height / 2;

	sink.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
}

const buildEllipsePath = ((shape: Shape) => {
	const width = shape.width();
	const height = shape.height();

	const cached = cache.get(shape);

	if (cached && cached.width === width && cached.height === height) {
		return cached.path;
	}

	const path = new Path2D();

	buildEllipseOutline(path, width, height);

	cache.set(shape, { path, width, height });

	return path;
}) as FigurePathBuilder;

buildEllipsePath.drawPath = (context, shape) => {
	context.beginPath();
	buildEllipseOutline(context, shape.width(), shape.height());
};

export { buildEllipsePath };
