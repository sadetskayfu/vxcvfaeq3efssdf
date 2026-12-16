import { ROUNDING_DECIMALS } from '@/features/board/constants';
import { roundTo } from '@/shared/utils';
import type { Point } from './types';

export function roundPoint(point: Point): Point {
	return { x: roundTo(point.x, ROUNDING_DECIMALS), y: roundTo(point.y, ROUNDING_DECIMALS) };
}
