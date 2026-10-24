import { EMPTY_OBJECT } from '@/shared/constants';
import { clamp } from '@/shared/helpers';
import type { FigurePathBuilder, FigurePathBuilderParams } from './create-figure-path-builder';
import type { Shape } from 'konva/lib/Shape';

type CachedRectPath = {
	key: string;
	path: Path2D;
};

const cache = new WeakMap<Shape, CachedRectPath>();

export const buildRectPath: FigurePathBuilder = (
	shape: Shape,
	{ cornerRadius = [0, 0, 0, 0] }: FigurePathBuilderParams = EMPTY_OBJECT
) => {
	const width = shape.width();
	const height = shape.height();

	const maxRadius = Math.max(0, Math.min(width, height) / 2);

	const [tl, tr, br, bl] = cornerRadius.map(radius => clamp(radius, 0, maxRadius)) as [
		number,
		number,
		number,
		number,
	];

	const key = JSON.stringify([width, height, tl, tr, br, bl]);

	const cached = cache.get(shape);

	if (cached?.key === key) {
		return cached.path;
	}

	const path = new Path2D();

	if (tl === 0 && tr === 0 && br === 0 && bl === 0) {
		path.rect(0, 0, width, height);
	} else {
		// Верхняя сторона.
		path.moveTo(tl, 0);
		path.lineTo(width - tr, 0);

		// Верхний правый угол.
		if (tr > 0) {
			path.arcTo(width, 0, width, tr, tr);
		} else {
			path.lineTo(width, 0);
		}

		// Правая сторона.
		path.lineTo(width, height - br);

		// Нижний правый угол.
		if (br > 0) {
			path.arcTo(width, height, width - br, height, br);
		} else {
			path.lineTo(width, height);
		}

		// Нижняя сторона.
		path.lineTo(bl, height);

		// Нижний левый угол.
		if (bl > 0) {
			path.arcTo(0, height, 0, height - bl, bl);
		} else {
			path.lineTo(0, height);
		}

		// Левая сторона.
		path.lineTo(0, tl);

		// Верхний левый угол.
		if (tl > 0) {
			path.arcTo(0, 0, tl, 0, tl);
		} else {
			path.lineTo(0, 0);
		}

		path.closePath();
	}

	cache.set(shape, { key, path });

	return path;
};
