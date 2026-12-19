import z from 'zod';
import {
	DrawnLineStrokeSizeSchema,
	DrawnLineStrokeWidthSchema,
	LineNodeClosedSchema,
	NodeColorSchema,
	NodeOpacitySchema,
	NodeOptionalColorSchema,
} from '../nodes';

/** Стиль новых штрихов; поля и их смысл — как в `DrawnLineNodeStylesSchema`. */
export const DrawingPresetSchema = z.object({
	fillColor: NodeOptionalColorSchema,
	strokeColor: NodeColorSchema,
	/** Условный размер тела линии 1..5. */
	strokeSize: DrawnLineStrokeSizeSchema,
	/** Обводка вокруг тела (только у открытой линии), px; 0 — без обводки. */
	strokeWidth: DrawnLineStrokeWidthSchema,
	closed: LineNodeClosedSchema,
	opacity: NodeOpacitySchema,
	/** Толщина зависит от нажима (у мыши — от скорости); `false` — ровная линия. */
	pressure: z.boolean().default(true).catch(true),
});
export const DrawingPresetArraySchema = z.array(DrawingPresetSchema).max(6);

export type DrawingPreset = z.infer<typeof DrawingPresetSchema>;
