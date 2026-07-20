import { roundToStep } from '@/shared/helpers';
import type { Position } from '../types';

export function roundPosToGrid(position: Position, step: number, snapToGrid: boolean): Position {
    if (!snapToGrid) {
        return position
    }

	return {
		x: roundToStep(position.x, step),
		y: roundToStep(position.y, step),
	};
}
