/**
 * Штрих от руки — как freedraw в excalidraw (`packages/element/src/shape.ts`,
 * getVariableWidthFreedrawOutline): храним сырые точки указателя, контур целиком строит
 * perfect-freehand. Превью и готовый узел считаются одной функцией, поэтому совпадают.
 */

import { getStroke, getStrokePoints } from 'perfect-freehand';
import { flattenOutline } from './flatten';
import type { Point } from './types';

/** Размер штриха — условный уровень 1..5, не пиксели. */
export const STROKE_SIZES = [1, 2, 3, 4, 5] as const;
export type StrokeSize = (typeof STROKE_SIZES)[number];

/**
 * Откуда толщина:
 * - `simulated` — мышь: perfect-freehand имитирует нажим по скорости (`simulatePressure`);
 * - `pen` — настоящее давление пера из `pressures`;
 * - `constant` — ровная линия (thinning 0).
 */
export type StrokePressure = 'simulated' | 'pen' | 'constant';

export type FreehandStroke = {
	points: readonly Point[];
	/** Давление пера 0..1 для каждой точки; нужно только при `pressure: 'pen'`. */
	pressures: readonly number[];
	size: StrokeSize;
	pressure: StrokePressure;
};

/** excalidraw: size = strokeWidth × 4.25 при strokeWidth 1 / 2 / 4. Уровни — между ними. */
const SIZE_FACTOR = 4.25;
const SIZE_MULTIPLIERS: Record<StrokeSize, number> = { 1: 1, 2: 1.5, 3: 2, 4: 3, 5: 4 };

const THINNING = 0.8;
const SMOOTHING = 0.5;
const STREAMLINE = 0.5;

/** Параметр `size` perfect-freehand для уровня. */
export function getStrokeSize(size: StrokeSize): number {
	return SIZE_FACTOR * SIZE_MULTIPLIERS[size];
}

/**
 * Наибольшее удаление краски от центральной линии: радиус не больше `size`, плюс 3 — у коротких
 * штрихов perfect-freehand рисует начальную шапку от точки на 3px дальше (как в excalidraw).
 */
export function getMaxStrokeRadius(size: StrokeSize): number {
	return getStrokeSize(size) + 3;
}

/**
 * Радиус самой толстой части штриха (нажим 1, у ровного — обычный): для попаданий ластика.
 * perfect-freehand (easing по умолчанию линейный): radius = size · (0.5 − thinning · (0.5 − pressure)).
 */
export function getStrokeRadius(size: StrokeSize, pressure: StrokePressure): number {
	return getStrokeSize(size) * (pressure === 'constant' ? 0.5 : 0.5 + THINNING * 0.5);
}

/**
 * Замкнутый штрих: в конец добавляется копия первой точки (и её давления). Без неё у дорисованной
 * стороны не было бы ни контура, ни попаданий.
 */
export function closeFreehandStroke(stroke: FreehandStroke): FreehandStroke {
	const { points, pressures } = stroke;

	if (points.length < 3) {
		return stroke;
	}

	const first = points[0];
	const last = points[points.length - 1];

	if (first.x === last.x && first.y === last.y) {
		return stroke;
	}

	return {
		...stroke,
		points: [...points, first],
		pressures: pressures.length > 0 ? [...pressures, pressures[0]] : pressures,
	};
}

const toInput = ({ points, pressures, pressure }: FreehandStroke) =>
	points.map((point, index) => [
		point.x,
		point.y,
		pressure === 'pen' ? (pressures[index] ?? 0.5) : 0.5,
	]);

/** Контур штриха — простые кольца без самопересечений (см. `flattenOutline`), заливаются цветом тела. */
export function getFreehandOutline(stroke: FreehandStroke): number[][][] {
	if (stroke.points.length === 0) {
		return [];
	}

	const outline = getStroke(toInput(stroke), {
		size: getStrokeSize(stroke.size),
		thinning: stroke.pressure === 'constant' ? 0 : THINNING,
		smoothing: SMOOTHING,
		streamline: STREAMLINE,
		simulatePressure: stroke.pressure === 'simulated',
		// excalidraw передаёт `last: true` и во время рисования: конец — ровно под указателем
		last: true,
	});

	// контур пересекает сам себя там, где штрих прошёл по одному месту: объединяем в простые кольца
	return flattenOutline(outline);
}

/**
 * Сглаженная центральная линия, вокруг которой нарисован контур (excalidraw:
 * getFreedrawStrokeCenterPoints). По ней заливка замкнутого штриха и попадания ластика: сырые
 * точки могут отстоять от нарисованного на несколько пикселей.
 */
export function getFreehandCenterline(stroke: FreehandStroke): Point[] {
	if (stroke.points.length === 0) {
		return [];
	}

	return getStrokePoints(toInput(stroke), {
		size: getStrokeSize(stroke.size),
		streamline: STREAMLINE,
		last: true,
	}).map(({ point }) => ({ x: point[0], y: point[1] }));
}
