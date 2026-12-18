import { roundTo } from '@/shared/utils';
import { BASE_ROUNDING_DECIMALS } from '../../constants';
import type { Point } from '../../types';

export function round(value: number, roundToPixel: boolean) {
	return roundTo(value, roundToPixel ? 0 : BASE_ROUNDING_DECIMALS);
}

export function roundPoint(point: Point, roundToPixel: boolean): Point {
	return {
		x: round(point.x, roundToPixel),
		y: round(point.y, roundToPixel),
	};
}
