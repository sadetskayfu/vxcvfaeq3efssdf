import type { Point } from './geometry';

/** Линия для отрисовки в координатах страницы. Нулевой длины — маркер точки. */
export type Guide = {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
	label?: string;
	dashed?: boolean;
};

export const guide = (a: Point, b: Point, label?: string): Guide =>
	label === undefined
		? { x0: a.x, y0: a.y, x1: b.x, y1: b.y }
		: { x0: a.x, y0: a.y, x1: b.x, y1: b.y, label };

export const sameGuide = (a: Guide, b: Guide) =>
	a.x0 === b.x0 &&
	a.y0 === b.y0 &&
	a.x1 === b.x1 &&
	a.y1 === b.y1 &&
	a.label === b.label &&
	a.dashed === b.dashed;

/** До двух знаков после запятой, без хвостовых нулей. */
export const distanceLabel = (d: number) => String(Math.round(Math.abs(d) * 100) / 100);
