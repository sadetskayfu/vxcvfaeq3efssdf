import z from 'zod';
import { BaseNodeSchema } from './base-node';
import {
	LineNodeClosedSchema,
	LineNodePointsSchema,
	MAX_NODE_STROKE_WIDTH,
	NODE_TYPE,
	NodeColorSchema,
	NodeOpacitySchema,
	NodeOptionalColorSchema,
	NodePositionSchema,
	NodeRotationSchema,
	NodeScale,
} from './shared';

/** Размер (толщина тела линии) — условный уровень 1..5, не пиксели, см. `modules/freehand`. */
export const DrawnLineStrokeSizeSchema = z
	.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)])
	.catch(2);

/** Толщина обводки вокруг тела линии в пикселях; 0 — без обводки. */
export const DrawnLineStrokeWidthSchema = z.number().min(0).max(MAX_NODE_STROKE_WIDTH).catch(0);

/**
 * Откуда толщина: `simulated` — мышь (нажим по скорости), `pen` — давление пера из `pressures`,
 * `constant` — ровная линия.
 */
export const DrawnLinePressureSchema = z
	.enum(['simulated', 'pen', 'constant'])
	.default('simulated')
	.catch('simulated');

/**
 * Тело линии — контур perfect-freehand толщиной `strokeSize`.
 *
 * Открытая (`closed: false`), как в демо perfect-freehand: тело залито `fillColor`, вокруг него
 * обводка `strokeColor` толщиной `strokeWidth`.
 *
 * Замкнутая (`closed: true`): обводки нет, тело залито `strokeColor`, а всё внутри — `fillColor`.
 */
export const DrawnLineNodeStylesSchema = z.object({
	fillColor: NodeOptionalColorSchema,
	strokeColor: NodeColorSchema,
	strokeSize: DrawnLineStrokeSizeSchema,
	strokeWidth: DrawnLineStrokeWidthSchema,
	closed: LineNodeClosedSchema,
	opacity: NodeOpacitySchema,
});

/**
 * Линия от руки. Точки — сырые точки указателя в собственной системе координат узла, без упрощения;
 * узел переносится, поворачивается и масштабируется как обычная фигура (`x`, `y`, `rotation`,
 * `scaleX`, `scaleY` — атрибуты группы Konva). Замыкающая точка не хранится: её добавляет
 * отрисовка, поэтому `closed` можно переключать у готового штриха.
 */
export const DrawnLineNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	...NodeScale.shape,
	type: z.literal(NODE_TYPE.DrawnLine).default('drawnLine').catch('drawnLine'),
	rotation: NodeRotationSchema,
	points: LineNodePointsSchema,
	pressure: DrawnLinePressureSchema,
	/** Давление пера 0..1 в каждой точке; только при `pressure: 'pen'`. */
	pressures: z.array(z.number().min(0).max(1)).default([]).catch([]),
	styles: DrawnLineNodeStylesSchema,
});

export type DrawnLineNodeStyles = z.infer<typeof DrawnLineNodeStylesSchema>;
export type DrawnLineNode = z.infer<typeof DrawnLineNodeSchema>;
