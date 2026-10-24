import type { FigurePathBuilder } from './create-figure-path-builder';
import type { Shape } from 'konva/lib/Shape';

type CachedPath = {
	path: Path2D;
	width: number;
	height: number;
};

const cache = new WeakMap<Shape, CachedPath>();

export const buildSpeechBubblePath: FigurePathBuilder = shape => {
	const width = shape.width();
	const height = shape.height();

	const tailW = width * 0.18;
	const tailH = height * 0.15;
	const bodyH = height - tailH;
	const tailX = width * 0.55;

	const r = Math.min(width, height) * 0.12;

	const cached = cache.get(shape);

	if (cached && cached.width === width && cached.height === height) {
		return cached.path;
	}

	const path = new Path2D();

	// Верхняя сторона.
	path.moveTo(r, 0);
	path.lineTo(width - r, 0);

	// Верхний правый угол.
	if (r > 0) {
		path.arcTo(width, 0, width, r, r);
	} else {
		path.lineTo(width, 0);
	}

	// Правая сторона тела.
	path.lineTo(width, bodyH - r);

	// Нижний правый угол тела.
	if (r > 0) {
		path.arcTo(width, bodyH, width - r, bodyH, r);
	} else {
		path.lineTo(width, bodyH);
	}

	// Хвостик.
	path.lineTo(tailX + tailW / 2, bodyH);
	path.lineTo(tailX, height);
	path.lineTo(tailX - tailW / 2, bodyH);

	// Нижняя сторона тела.
	path.lineTo(r, bodyH);

	// Нижний левый угол.
	if (r > 0) {
		path.arcTo(0, bodyH, 0, bodyH - r, r);
	} else {
		path.lineTo(0, bodyH);
	}

	// Левая сторона.
	path.lineTo(0, r);

	// Верхний левый угол.
	if (r > 0) {
		path.arcTo(0, 0, r, 0, r);
	} else {
		path.lineTo(0, 0);
	}

	path.closePath();

	cache.set(shape, { path, width, height });

	return path;
};
