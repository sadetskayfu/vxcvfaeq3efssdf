import {
	closeFreehandStroke,
	getFreehandCenterline,
	getFreehandOutline,
	type FreehandStroke,
	type Point,
} from '../../modules/freehand';
import { getPointsBounds } from '../geometry/points';
import type { DrawnLineNode } from '../../model/nodes';
import type { Rect } from '../../types';

export type DrawnLineGeometry = {
	/** Сглаженная центральная линия: внутренность замкнутого штриха и попадания ластика. */
	centerline: Point[];
	/** Контур тела линии (perfect-freehand): многоугольник толщиной `strokeSize`. */
	outline: number[][][];
	/** Штрих замкнут: последняя точка центральной линии совпадает с первой. */
	closed: boolean;
	/**
	 * Габарит тела линии (контура `outline`) без обводки. Квадратичные кривые через середины
	 * (`traceOutline`) не выходят за выпуклую оболочку точек контура, поэтому габарит точек точный.
	 */
	bodyBounds: Rect;
};

function getRingsBounds(rings: readonly (readonly number[][])[]): Rect | null {
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;

	rings.forEach(ring =>
		ring.forEach(([x, y]) => {
			minX = Math.min(minX, x);
			minY = Math.min(minY, y);
			maxX = Math.max(maxX, x);
			maxY = Math.max(maxY, y);
		})
	);

	return Number.isFinite(minX) ? { x: minX, y: minY, width: maxX - minX, height: maxY - minY } : null;
}

type CacheEntry = {
	size: DrawnLineNode['styles']['strokeSize'];
	closed: boolean;
	pressure: DrawnLineNode['pressure'];
	pressures: DrawnLineNode['pressures'];
	geometry: DrawnLineGeometry;
};

/**
 * Кэш по массиву точек: точки меняются только при создании штриха, а перенос, поворот и масштаб
 * (новый объект узла) геометрию не трогают.
 */
const cache = new WeakMap<DrawnLineNode['points'], CacheEntry>();

/** Штрих узла для perfect-freehand; у замкнутого в конце — копия первой точки. */
export function getDrawnLineStroke(node: DrawnLineNode): FreehandStroke {
	const stroke: FreehandStroke = {
		points: node.points,
		pressures: node.pressures,
		size: node.styles.strokeSize,
		pressure: node.pressure,
	};

	return node.styles.closed ? closeFreehandStroke(stroke) : stroke;
}

/** Геометрия штриха в его собственной системе координат. */
export function getDrawnLineGeometry(node: DrawnLineNode): DrawnLineGeometry {
	const cached = cache.get(node.points);

	if (
		cached &&
		cached.size === node.styles.strokeSize &&
		cached.closed === node.styles.closed &&
		cached.pressure === node.pressure &&
		cached.pressures === node.pressures
	) {
		return cached.geometry;
	}

	const stroke = getDrawnLineStroke(node);
	const centerline = getFreehandCenterline(stroke);
	const outline = getFreehandOutline(stroke);
	const geometry = {
		centerline,
		outline,
		closed: node.styles.closed && centerline.length > 2,
		bodyBounds: getRingsBounds(outline) ?? getPointsBounds(node.points, 0),
	};

	cache.set(node.points, {
		size: node.styles.strokeSize,
		closed: node.styles.closed,
		pressure: node.pressure,
		pressures: node.pressures,
		geometry,
	});

	return geometry;
}
