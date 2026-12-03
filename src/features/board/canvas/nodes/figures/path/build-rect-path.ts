import { clamp, EMPTY_OBJECT } from '@/shared/utils';
import type { FigurePathBuilder, FigurePathBuilderParams } from './create-figure-path-builder';
import type { PathSink } from './path-sink';
import type { Shape } from 'konva/lib/Shape';

type CornerRadii = [number, number, number, number];

type CachedRectPath = {
	key: string;
	path: Path2D;
};

const cache = new WeakMap<Shape, CachedRectPath>();

function getCornerRadii(width: number, height: number, cornerRadius: CornerRadii): CornerRadii {
	const maxRadius = Math.max(0, Math.min(width, height) / 2);

	return cornerRadius.map(radius => clamp(radius, 0, maxRadius)) as CornerRadii;
}

function buildRectOutline(
	sink: PathSink,
	width: number,
	height: number,
	[tl, tr, br, bl]: CornerRadii
) {
	if (tl === 0 && tr === 0 && br === 0 && bl === 0) {
		sink.rect(0, 0, width, height);

		return;
	}

	// Верхняя сторона.
	sink.moveTo(tl, 0);
	sink.lineTo(width - tr, 0);

	// Верхний правый угол.
	if (tr > 0) {
		sink.arcTo(width, 0, width, tr, tr);
	} else {
		sink.lineTo(width, 0);
	}

	// Правая сторона.
	sink.lineTo(width, height - br);

	// Нижний правый угол.
	if (br > 0) {
		sink.arcTo(width, height, width - br, height, br);
	} else {
		sink.lineTo(width, height);
	}

	// Нижняя сторона.
	sink.lineTo(bl, height);

	// Нижний левый угол.
	if (bl > 0) {
		sink.arcTo(0, height, 0, height - bl, bl);
	} else {
		sink.lineTo(0, height);
	}

	// Левая сторона.
	sink.lineTo(0, tl);

	// Верхний левый угол.
	if (tl > 0) {
		sink.arcTo(0, 0, tl, 0, tl);
	} else {
		sink.lineTo(0, 0);
	}

	sink.closePath();
}

const buildRectPath = ((
	shape: Shape,
	{ cornerRadius = [0, 0, 0, 0] }: FigurePathBuilderParams = EMPTY_OBJECT
) => {
	const width = shape.width();
	const height = shape.height();

	const radii = getCornerRadii(width, height, cornerRadius);

	const key = JSON.stringify([width, height, ...radii]);

	const cached = cache.get(shape);

	if (cached?.key === key) {
		return cached.path;
	}

	const path = new Path2D();

	buildRectOutline(path, width, height, radii);

	cache.set(shape, { key, path });

	return path;
}) as FigurePathBuilder;

buildRectPath.drawPath = (context, shape, params = EMPTY_OBJECT) => {
	const width = shape.width();
	const height = shape.height();
	const cornerRadius = params.cornerRadius ?? [0, 0, 0, 0];

	context.beginPath();
	buildRectOutline(context, width, height, getCornerRadii(width, height, cornerRadius));
};

export { buildRectPath };
