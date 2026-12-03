import type { FigurePathBuilder, FigurePathBuilderParams } from './path/create-figure-path-builder';
import type { Context } from 'konva/lib/Context';
import type { Shape } from 'konva/lib/Shape';

export function figureHitFunc(
	context: Context,
	shape: Shape,
	pathBuilder: FigurePathBuilder,
	parmas?: FigurePathBuilderParams
) {
	const path = pathBuilder(shape, parmas);

	context.save();

	try {
		context.fillStyle = shape.colorKey;
		context.fill(path);
	} finally {
		context.restore();
	}
}
