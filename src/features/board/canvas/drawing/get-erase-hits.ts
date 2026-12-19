import {
	getMaxStrokeRadius,
	getStrokeRadius,
	getRotatedRectCorners,
	isPointInPolygon,
	isSegmentNearPolyline,
} from '../../modules/freehand';
import { flattenCurve } from '../../utils/geometry/points';
import {
	getDrawnLineGeometry,
	getLineTension,
	inverseTransformDrawnLinePoint,
} from '../../utils/nodes';
import type { MyNode } from '../../model/nodes';
import type { Tree } from '../../modules/tree';
import type { Point } from '../../types';

const ERASER_TOLERANCE_PX = 5;
/** Шагов на сегмент при спрямлении изогнутых линий. */
const CURVE_STEPS = 8;

function hitsNode(node: MyNode, start: Point, end: Point, tolerance: number): boolean {
	switch (node.type) {
		case 'frame':
		case 'section': {
			// Только по рамке: иначе любой ластик внутри удалил бы контейнер со всем содержимым.
			const corners = getRotatedRectCorners(node.x, node.y, node.width, node.height, 0);

			return isSegmentNearPolyline(start, end, corners, tolerance, true);
		}

		case 'line':
		case 'connectionLine': {
			const tension = getLineTension(node);
			const points = tension === 0 ? node.points : flattenCurve(node.points, tension, CURVE_STEPS);
			const closed = node.type === 'line' && node.styles.closed;

			if (isSegmentNearPolyline(start, end, points, tolerance + node.styles.strokeWidth / 2, closed)) {
				return true;
			}

			return (
				node.type === 'line' &&
				node.styles.closed &&
				node.styles.fillColor !== null &&
				isPointInPolygon(end, points)
			);
		}

		case 'drawnLine': {
			// Проверка в системе координат штриха: точки не трансформируются, трансформируется
			// только отрезок следа (2 точки). Допуск переводится в те же единицы.
			const { centerline, closed } = getDrawnLineGeometry(node);
			const localStart = inverseTransformDrawnLinePoint(node, start);
			const localEnd = inverseTransformDrawnLinePoint(node, end);
			const scale = Math.max(Math.min(Math.abs(node.scaleX), Math.abs(node.scaleY)), 1e-6);
			// обводка есть только у открытой линии и рисуется по краю тела (половина — снаружи)
			const outline = closed ? 0 : node.styles.strokeWidth / 2;
			const reach =
				tolerance / scale + getStrokeRadius(node.styles.strokeSize, node.pressure) + outline;

			// замкнутая центральная линия уже кончается первой точкой: отдельно замыкать не нужно
			if (isSegmentNearPolyline(localStart, localEnd, centerline, reach, false)) {
				return true;
			}

			return closed && isPointInPolygon(localEnd, centerline);
		}

		default: {
			// фигуры, текст, картинки: по габаритному прямоугольнику (с поворотом), включая внутренность
			const corners = getRotatedRectCorners(
				node.x,
				node.y,
				node.width,
				node.height,
				'rotation' in node ? node.rotation : 0
			);

			return (
				isSegmentNearPolyline(start, end, corners, tolerance, true) || isPointInPolygon(end, corners)
			);
		}
	}
}

export type EraseHitsOptions = {
	zoom: number;
	/** Только штрихи от руки. */
	onlyDrawn: boolean;
	/** Эти узлы не проверяются (уже задеты). */
	skip?: ReadonlySet<string>;
	/** Проверяются только эти узлы (возврат задетых с Alt). */
	only?: ReadonlySet<string>;
};

/** Насколько далеко за габарит узла (без толщины) может доставать его линия. */
function getStrokeMargin(node: MyNode): number {
	if (node.type === 'drawnLine') {
		return (
			(getMaxStrokeRadius(node.styles.strokeSize) + node.styles.strokeWidth / 2) *
			Math.max(Math.abs(node.scaleX), Math.abs(node.scaleY))
		);
	}

	return 'strokeWidth' in node.styles ? node.styles.strokeWidth : 0;
}

/**
 * Узлы, которые задевает отрезок следа ластика `start → end` (мировые координаты).
 * Как в excalidraw: на событие проверяется один последний отрезок, уже задетые узлы пропускаются,
 * далёкие отсеиваются по габариту до любой точной проверки.
 * Скрытые и заблокированные (в том числе через предка) не стираются.
 */
export function getEraseHits(
	tree: Tree<MyNode>,
	start: Point,
	end: Point,
	{ zoom, onlyDrawn, skip, only }: EraseHitsOptions
): string[] {
	const tolerance = ERASER_TOLERANCE_PX / zoom;
	const segmentBox = {
		minX: Math.min(start.x, end.x),
		minY: Math.min(start.y, end.y),
		maxX: Math.max(start.x, end.x),
		maxY: Math.max(start.y, end.y),
	};
	const hits: string[] = [];

	const test = (node: MyNode) => {
		if ((onlyDrawn && node.type !== 'drawnLine') || skip?.has(node.id)) {
			return;
		}

		const worldBox = tree.worldBox(node.id);

		if (!worldBox) {
			return;
		}

		const margin = tolerance + getStrokeMargin(node);

		if (
			worldBox.maxX + margin < segmentBox.minX ||
			worldBox.minX - margin > segmentBox.maxX ||
			worldBox.maxY + margin < segmentBox.minY ||
			worldBox.minY - margin > segmentBox.maxY
		) {
			return;
		}

		if (tree.isHidden(node.id) || tree.isLocked(node.id)) {
			return;
		}

		const origin = tree.originOf(node.id);
		const localStart = { x: start.x - origin.x, y: start.y - origin.y };
		const localEnd = { x: end.x - origin.x, y: end.y - origin.y };

		if (hitsNode(node, localStart, localEnd, tolerance)) {
			hits.push(node.id);
		}
	};

	if (only) {
		only.forEach(id => {
			const node = tree.node(id);

			if (node) {
				test(node);
			}
		});
	} else {
		tree.nodes.forEach(test);
	}

	return hits;
}
