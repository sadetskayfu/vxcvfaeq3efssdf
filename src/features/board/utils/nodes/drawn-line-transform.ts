import { normalizeAngle, round } from '../geometry';
import { getDrawnLineGeometry } from './drawn-line-geometry';
import type { DrawnLineNode } from '../../model/nodes';
import type { Direction, Point, Rect } from '../../types';

type DrawnLineTransform = Pick<DrawnLineNode, 'x' | 'y' | 'rotation' | 'scaleX' | 'scaleY'>;

const DEG_TO_RAD = Math.PI / 180;

/**
 * Габарит штриха в его собственной системе координат — точно по нарисованному: контур тела плюс
 * половина обводки у открытой линии (обводка идёт по краю тела). По нему рамка выделения, дерево
 * узлов, снаппинг и трансформер.
 *
 * Собственный габарит Shape в Konva — только тело (`getDrawnLineGeometry(node).bodyBounds`):
 * половину обводки к нему прибавляет сам `getClientRect`, когда у Shape включена обводка.
 */
export function getDrawnLineLocalBounds(node: DrawnLineNode): Rect {
	const { bodyBounds, closed } = getDrawnLineGeometry(node);
	const outline = !closed && node.styles.strokeWidth > 0 ? node.styles.strokeWidth / 2 : 0;

	return {
		x: bodyBounds.x - outline,
		y: bodyBounds.y - outline,
		width: bodyBounds.width + outline * 2,
		height: bodyBounds.height + outline * 2,
	};
}

/** Точка штриха → координаты родителя (как `Konva.Node.getTransform().point`). */
export function transformDrawnLinePoint(node: DrawnLineTransform, point: Point): Point {
	const angle = node.rotation * DEG_TO_RAD;
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const x = point.x * node.scaleX;
	const y = point.y * node.scaleY;

	return { x: node.x + x * cos - y * sin, y: node.y + x * sin + y * cos };
}

/** Координаты родителя → точка в системе штриха (обратное `transformDrawnLinePoint`). */
export function inverseTransformDrawnLinePoint(node: DrawnLineTransform, point: Point): Point {
	const angle = node.rotation * DEG_TO_RAD;
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const dx = point.x - node.x;
	const dy = point.y - node.y;
	const safeScale = (scale: number) => (Math.abs(scale) < 1e-9 ? 1e-9 : scale);

	return {
		x: (dx * cos + dy * sin) / safeScale(node.scaleX),
		y: (-dx * sin + dy * cos) / safeScale(node.scaleY),
	};
}

/**
 * Повёрнутый прямоугольник штриха в координатах родителя, в формате фигур (`getRect`, `boxNode`):
 * левый верхний угол, положительные размеры и поворот вокруг этого угла. Отражение (отрицательный
 * масштаб) переносит угол на другую сторону габарита.
 */
export function getDrawnLineBox(node: DrawnLineNode): Rect & { rotation: number } {
	const bounds = getDrawnLineLocalBounds(node);
	const angle = node.rotation * DEG_TO_RAD;
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);

	// в повёрнутой системе: левый верхний угол масштабированного габарита
	const u = node.scaleX >= 0 ? bounds.x * node.scaleX : (bounds.x + bounds.width) * node.scaleX;
	const v = node.scaleY >= 0 ? bounds.y * node.scaleY : (bounds.y + bounds.height) * node.scaleY;

	return {
		x: node.x + u * cos - v * sin,
		y: node.y + u * sin + v * cos,
		width: bounds.width * Math.abs(node.scaleX),
		height: bounds.height * Math.abs(node.scaleY),
		rotation: node.rotation,
	};
}

/** Точки штриха в координатах родителя. */
export function getDrawnLineParentPoints(node: DrawnLineNode): Point[] {
	return node.points.map(point => transformDrawnLinePoint(node, point));
}

/**
 * Отражение относительно оси `axis` (в координатах родителя). Точки не трогаются: отражение
 * T' = M·T раскладывается обратно в позицию, поворот и масштаб.
 * Горизонтально: x' = 2a - x, rotation' = -rotation, scaleX' = -scaleX (вертикально — аналогично по y).
 */
export function mirrorDrawnLineNode(
	node: DrawnLineNode,
	direction: Direction,
	axis: number,
	roundToPixel: boolean
): DrawnLineNode {
	const rotation = round(normalizeAngle(-node.rotation), roundToPixel);

	return direction === 'horizontal'
		? { ...node, x: 2 * axis - node.x, rotation, scaleX: -node.scaleX }
		: { ...node, y: 2 * axis - node.y, rotation, scaleY: -node.scaleY };
}
