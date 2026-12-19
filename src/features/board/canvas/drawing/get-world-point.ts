import type { Point } from '../../types';
import type Konva from 'konva';

/** Клиентские координаты события → координаты мира (страницы) с учётом камеры. */
export function getWorldPoint(stage: Konva.Stage, event: { clientX: number; clientY: number }): Point {
	const rect = stage.container().getBoundingClientRect();

	return stage
		.getAbsoluteTransform()
		.copy()
		.invert()
		.point({ x: event.clientX - rect.left, y: event.clientY - rect.top });
}
