import { roundToStep } from '@/shared/helpers';
import type { Point } from '../../types';

export function roundPointToGrid(point: Point, step: number, snapToGrid: boolean): Point {
	if (!snapToGrid) {
		return point;
	}

	return {
		x: roundToStep(point.x, step),
		y: roundToStep(point.y, step),
	};
}
