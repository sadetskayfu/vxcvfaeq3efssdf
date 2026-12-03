import type { FigurePathBuilder } from './create-figure-path-builder';
import type { PathSink } from './path-sink';
import type { Shape } from 'konva/lib/Shape';

type CachedPath = {
	path: Path2D;
	width: number;
	height: number;
};

const cache = new WeakMap<Shape, CachedPath>();

function buildSpeechBubbleOutline(sink: PathSink, width: number, height: number) {
	const tailW = width * 0.18;
	const tailH = height * 0.15;
	const bodyH = height - tailH;
	const tailX = width * 0.55;

	const r = Math.min(width, height) * 0.12;

	// Верхняя сторона.
	sink.moveTo(r, 0);
	sink.lineTo(width - r, 0);

	// Верхний правый угол.
	if (r > 0) {
		sink.arcTo(width, 0, width, r, r);
	} else {
		sink.lineTo(width, 0);
	}

	// Правая сторона тела.
	sink.lineTo(width, bodyH - r);

	// Нижний правый угол тела.
	if (r > 0) {
		sink.arcTo(width, bodyH, width - r, bodyH, r);
	} else {
		sink.lineTo(width, bodyH);
	}

	// Хвостик.
	sink.lineTo(tailX + tailW / 2, bodyH);
	sink.lineTo(tailX, height);
	sink.lineTo(tailX - tailW / 2, bodyH);

	// Нижняя сторона тела.
	sink.lineTo(r, bodyH);

	// Нижний левый угол.
	if (r > 0) {
		sink.arcTo(0, bodyH, 0, bodyH - r, r);
	} else {
		sink.lineTo(0, bodyH);
	}

	// Левая сторона.
	sink.lineTo(0, r);

	// Верхний левый угол.
	if (r > 0) {
		sink.arcTo(0, 0, r, 0, r);
	} else {
		sink.lineTo(0, 0);
	}

	sink.closePath();
}

const buildSpeechBubblePath = ((shape: Shape) => {
	const width = shape.width();
	const height = shape.height();

	const cached = cache.get(shape);

	if (cached && cached.width === width && cached.height === height) {
		return cached.path;
	}

	const path = new Path2D();

	buildSpeechBubbleOutline(path, width, height);

	cache.set(shape, { path, width, height });

	return path;
}) as FigurePathBuilder;

buildSpeechBubblePath.drawPath = (context, shape) => {
	context.beginPath();
	buildSpeechBubbleOutline(context, shape.width(), shape.height());
};

export { buildSpeechBubblePath };
