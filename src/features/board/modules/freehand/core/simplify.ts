/**
 * Упрощение штриха после рисования. Порт `figcraft/crates/geom/src/smooth.rs` (#3224) без
 * последнего шага (кубики строятся при отрисовке, см. `curve.ts`), с давлением в каждой точке.
 *
 * 1. Прореживание: точки ближе `spacing` к последней оставленной выкидываются — медленный штрих с
 *    точками через пиксель больше не скачет туда-сюда по пиксельной сетке.
 * 2. Гауссово сглаживание: каждая точка (и её давление) сдвигается к взвешенному среднему соседей
 *    по длине штриха (`sigma`), окно сужается к неподвижным точкам; быстрый штрих почти не двигается.
 * 3. Рамер — Дуглас — Пекер с точностью `accuracy`. Давление считается третьей координатой
 *    (`pressure * pressureScale`), чтобы на прямом участке не потерялось изменение толщины.
 *
 * Концы и развороты больше чем на 90° остаются на месте: у каракуль углы остаются углами.
 */

import type { StrokePoint } from './types';

export type SimplifyOptions = {
	/** Минимальное расстояние между соседними точками. */
	spacing: number;
	/** Ширина гауссова сглаживания вдоль штриха. */
	sigma: number;
	/** Допустимое отклонение упрощённой ломаной. */
	accuracy: number;
	/** Сколько единиц длины соответствует давлению 1 (обычно толщина штриха). */
	pressureScale: number;
};

const isFinitePoint = (point: StrokePoint) =>
	Number.isFinite(point.x) && Number.isFinite(point.y) && Number.isFinite(point.pressure);

const distance = (a: StrokePoint, b: StrokePoint) => Math.hypot(b.x - a.x, b.y - a.y);

/**
 * Конечные точки не ближе `spacing` друг к другу (и без повторов), первая и последняя сохраняются.
 * Штрих, не отошедший от начала на `spacing`, сохраняет самую дальнюю точку, чтобы короткий штрих
 * туда-обратно не стянулся в точку.
 */
function thin(points: readonly StrokePoint[], spacing: number): StrokePoint[] {
	const finite = points.filter(isFinitePoint);
	const first = finite[0];

	if (!first) {
		return [];
	}

	const out = [first];
	let last = first;
	let far = first;

	for (const point of finite.slice(1)) {
		last = point;

		if (distance(first, point) > distance(first, far)) {
			far = point;
		}

		const kept = out[out.length - 1];

		if ((point.x !== kept.x || point.y !== kept.y) && distance(kept, point) >= spacing) {
			out.push(point);
		}
	}

	if (out.length === 1) {
		if (far !== first) {
			out.push(far);
		}

		if (last !== far) {
			out.push(last);
		}

		return out;
	}

	// Штрих кончается там, где отпустили, вместо слишком близкой оставленной точки — если только
	// он там не разворачивается: тогда разворот остаётся, а конец добавляется после него.
	if (out[out.length - 1] !== last) {
		const kept = out[out.length - 1];
		const previous = out[out.length - 2];
		const turnsBack =
			!previous ||
			(kept.x - previous.x) * (last.x - kept.x) + (kept.y - previous.y) * (last.y - kept.y) < 0;

		if (!turnsBack) {
			out.pop();
		}

		out.push(last);
	}

	return out;
}

/** Неподвижные точки: концы и развороты больше чем на прямой угол. */
export function getCorners(points: readonly StrokePoint[]): boolean[] {
	return points.map((point, index) => {
		const previous = points[index - 1];
		const next = points[index + 1];

		if (!previous || !next) {
			return true;
		}

		return (point.x - previous.x) * (next.x - point.x) + (point.y - previous.y) * (next.y - point.y) < 0;
	});
}

/** Первый индекс в [from, to), где `values[index] >= target` (`values` не убывает). */
function lowerBound(values: readonly number[], target: number, from: number, to: number) {
	let low = from;
	let high = to;

	while (low < high) {
		const middle = (low + high) >> 1;

		if (values[middle] < target) {
			low = middle + 1;
		} else {
			high = middle;
		}
	}

	return low;
}

/** Гауссово сглаживание позиций и давления, не дальше 3σ и никогда через угол. */
function smoothed(points: readonly StrokePoint[], corners: readonly boolean[], sigma: number): StrokePoint[] {
	if (!(sigma > 0 && Number.isFinite(sigma))) {
		return [...points];
	}

	const count = points.length;
	const along: number[] = [];
	let total = 0;

	points.forEach((point, index) => {
		if (index > 0) {
			total += distance(points[index - 1], point);
		}

		along.push(total);
	});

	// ближайший угол дальше по штриху
	const nextCorner: number[] = new Array(count);
	let corner = count - 1;

	for (let index = count - 1; index >= 0; index--) {
		if (corners[index]) {
			corner = index;
		}

		nextCorner[index] = corner;
	}

	const out = [...points];
	let low = 0;

	for (let index = 0; index < count; index++) {
		if (corners[index]) {
			low = index;
			continue;
		}

		const high = nextCorner[index];
		const position = along[index];
		const reach = Math.min(3 * sigma, position - along[low], along[high] - position);

		let sumX = 0;
		let sumY = 0;
		let sumPressure = 0;
		let weight = 0;

		// только точки в пределах досягаемости, найденные двоичным поиском: работа остаётся
		// линейной по длине штриха, сколько бы он ни шёл между углами
		const first = lowerBound(along, position - reach, low, high + 1);
		const last = lowerBound(along, position + reach + 1e-9, low, high + 1);

		for (let other = first; other < last; other++) {
			const offset = along[other] - position;
			const w = Math.exp(-0.5 * (offset / sigma) ** 2);

			sumX += points[other].x * w;
			sumY += points[other].y * w;
			sumPressure += points[other].pressure * w;
			weight += w;
		}

		if (weight > 0) {
			out[index] = { x: sumX / weight, y: sumY / weight, pressure: sumPressure / weight };
		}
	}

	return out;
}

/** Квадрат расстояния от точки до отрезка в пространстве (x, y, pressure * scale). */
function distanceToSegmentSquared(
	point: StrokePoint,
	start: StrokePoint,
	end: StrokePoint,
	pressureScale: number
) {
	const px = point.x - start.x;
	const py = point.y - start.y;
	const pp = (point.pressure - start.pressure) * pressureScale;
	const dx = end.x - start.x;
	const dy = end.y - start.y;
	const dp = (end.pressure - start.pressure) * pressureScale;
	const lengthSquared = dx * dx + dy * dy + dp * dp;
	const t = lengthSquared > 0 ? Math.max(0, Math.min(1, (px * dx + py * dy + pp * dp) / lengthSquared)) : 0;

	return (px - t * dx) ** 2 + (py - t * dy) ** 2 + (pp - t * dp) ** 2;
}

/** Индексы точек, которые надо оставить: RDP между соседними углами, углы остаются все. */
function reduced(
	points: readonly StrokePoint[],
	corners: readonly boolean[],
	accuracy: number,
	pressureScale: number
): number[] {
	const keep = corners.map(Boolean);
	const fixed = corners.flatMap((isCorner, index) => (isCorner ? [index] : []));
	const todo: [number, number][] = fixed.slice(1).map((end, index) => [fixed[index], end]);
	const accuracySquared = accuracy * accuracy;

	while (todo.length > 0) {
		const [start, end] = todo.pop()!;
		let farIndex = -1;
		let farDistance = 0;

		for (let index = start + 1; index < end; index++) {
			const d = distanceToSegmentSquared(points[index], points[start], points[end], pressureScale);

			if (d > farDistance) {
				farDistance = d;
				farIndex = index;
			}
		}

		if (farIndex !== -1 && farDistance > accuracySquared) {
			keep[farIndex] = true;
			todo.push([start, farIndex], [farIndex, end]);
		}
	}

	return keep.flatMap((isKept, index) => (isKept ? [index] : []));
}

/** Упрощённый штрих. Меньше двух различных точек — штрих из одной точки (её можно нарисовать точкой). */
export function simplifyStroke(points: readonly StrokePoint[], options: SimplifyOptions): StrokePoint[] {
	const thinned = thin(points, options.spacing);

	if (thinned.length < 3) {
		return thinned;
	}

	const corners = getCorners(thinned);
	const smoothedPoints = smoothed(thinned, corners, options.sigma);
	const keep = reduced(smoothedPoints, corners, options.accuracy, options.pressureScale);

	return keep.map(index => smoothedPoints[index]);
}
