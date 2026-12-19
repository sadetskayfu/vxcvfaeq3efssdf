import { MinimapRecord } from '../../modules/minimap';
import { flattenCurve } from '../../utils/geometry/points';
import { getLineTension } from '../../utils/nodes';
import type { MyNode } from '../../model/nodes';
import type { Point, Tree } from '../../modules/tree';

/** Ломаные прореживаются до стольких точек (на карте больше не разглядеть). */
const MAX_PATH_POINTS = 24;
/** Шагов на сегмент при спрямлении изогнутых линий. */
const CURVE_STEPS = 4;

const DEG_TO_RAD = Math.PI / 180;

/** Равномерно берёт не больше `MAX_PATH_POINTS` точек, первая и последняя сохраняются. */
function downsample(points: readonly Point[]): readonly Point[] {
	if (points.length <= MAX_PATH_POINTS) {
		return points;
	}

	const step = (points.length - 1) / (MAX_PATH_POINTS - 1);

	return Array.from({ length: MAX_PATH_POINTS }, (_, index) => points[Math.round(index * step)]);
}

/**
 * Узлы доски → записи мини-карты в мировых координатах (формат в `MinimapRecord`).
 * Скрытые узлы (и узлы в скрытых контейнерах) пропускаются; фреймы и секции рисуются контуром.
 * `include` оставляет только нужные узлы (например, подсвеченные).
 * Каждый вызов возвращает новый массив: его буфер уходит воркеру.
 */
export function encodeMinimapNodes(
	tree: Tree<MyNode>,
	include?: (id: string) => boolean
): Float32Array {
	const records: number[] = [];

	const pushPath = (worldPoints: readonly Point[]) => {
		const points = downsample(worldPoints);

		if (points.length === 0) {
			return;
		}

		records.push(MinimapRecord.PATH, points.length);

		for (const point of points) {
			records.push(point.x, point.y);
		}
	};

	for (const node of tree.nodes) {
		if ((include && !include(node.id)) || tree.isHidden(node.id)) {
			continue;
		}

		const origin = tree.originOf(node.id);

		switch (node.type) {
			case 'line':
			case 'connectionLine': {
				// точки линии — в координатах родителя
				const tension = getLineTension(node);
				const points = tension === 0 ? node.points : flattenCurve(node.points, tension, CURVE_STEPS);

				pushPath(points.map(point => ({ x: point.x + origin.x, y: point.y + origin.y })));
				break;
			}

			case 'drawnLine': {
				// Konva.Line: масштаб, затем поворот вокруг (x, y), затем сдвиг на (x, y)
				const angle = node.rotation * DEG_TO_RAD;
				const cos = Math.cos(angle);
				const sin = Math.sin(angle);

				pushPath(
					node.points.map(point => {
						const scaledX = point.x * node.scaleX;
						const scaledY = point.y * node.scaleY;

						return {
							x: origin.x + node.x + scaledX * cos - scaledY * sin,
							y: origin.y + node.y + scaledX * sin + scaledY * cos,
						};
					})
				);
				break;
			}

			default: {
				// Прямоугольник Konva вращается вокруг левого верхнего угла, запись — вокруг центра.
				const angle = ('rotation' in node ? node.rotation : 0) * DEG_TO_RAD;
				const cos = Math.cos(angle);
				const sin = Math.sin(angle);
				const halfWidth = node.width / 2;
				const halfHeight = node.height / 2;

				records.push(
					node.type === 'frame' || node.type === 'section'
						? MinimapRecord.FRAME
						: MinimapRecord.BOX,
					origin.x + node.x + halfWidth * cos - halfHeight * sin,
					origin.y + node.y + halfWidth * sin + halfHeight * cos,
					node.width,
					node.height,
					angle
				);
				break;
			}
		}
	}

	return new Float32Array(records);
}

