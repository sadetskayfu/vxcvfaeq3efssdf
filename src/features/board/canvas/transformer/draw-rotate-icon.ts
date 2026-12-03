import type Konva from 'konva';

const ROTATE_PATHS = [
	new Path2D('M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8'),
	new Path2D('M21 3v5h-5'),
];

export function drawRotateIcon(
	ctx: Konva.Context,
	shape: Konva.Shape,
	params: { size: number; strokeColor: string; fillColor: string }
) {
	const context = ctx._context as CanvasRenderingContext2D;
	const size = shape.width();
	const scale = params.size / 24;
	const shift = (size - params.size) / 2;

	context.save();

	// заливка под стрелкой
	context.beginPath();
	context.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
	context.fillStyle = params.fillColor;
	context.fill();

	// стрелка
	context.translate(shift, shift);
	context.scale(scale, scale);
	context.lineWidth = 2;
	context.lineCap = 'round';
	context.lineJoin = 'round';
	context.strokeStyle = params.strokeColor;
	ROTATE_PATHS.forEach(path => context.stroke(path));

	context.restore();
}

export function drawRotateHit(ctx: Konva.Context, shape: Konva.Shape) {
	ctx.beginPath();
	ctx.rect(0, 0, shape.width(), shape.height());
	ctx.closePath();
	ctx.fillStrokeShape(shape);
}
