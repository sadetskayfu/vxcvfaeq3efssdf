import { roundToStep } from '@/shared/helpers';
import type { Point } from '../../types';

export function roundPointToGrid(point: Point, step: number): Point {
	return {
		x: roundToStep(point.x, step),
		y: roundToStep(point.y, step),
	};
}
