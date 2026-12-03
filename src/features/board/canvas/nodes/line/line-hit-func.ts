import { getRectFromPoints } from '@/features/board/utils/geometry';
import { isKonvaLine } from '@/features/board/utils/konva-nodes';
import type { Context } from 'konva/lib/Context';
import type { Shape } from 'konva/lib/Shape';

export function lineHitFunc(context: Context, shape: Shape) {
	if (isKonvaLine(shape)) {
		const points = shape.points();
		const rect = getRectFromPoints(points);
		const x = rect.x
		const y = rect.y 
		const width = rect.width 
		const height = rect.height
         
		context.beginPath();
		context.rect(x, y, width, height);
		context.closePath();
		context.fillStrokeShape(shape);
	}
}
