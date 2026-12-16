import z from 'zod';
import {
	NodeColorSchema,
	NodeOpacitySchema,
	NodeOptionalColorSchema,
	NodeStrokeStyleSchema,
	NodeStrokeWidthSchema,
} from '../nodes';

export const DrawingPresetSchema = z.object({
	fillColor: NodeOptionalColorSchema,
	strokeColor: NodeColorSchema,
	strokeWidth: NodeStrokeWidthSchema,
	strokeStyle: NodeStrokeStyleSchema,
	opacity: NodeOpacitySchema,
	closed: z.boolean()
});
export const DrawingPresetArraySchema = z.array(DrawingPresetSchema).max(6);

export type DrawingPreset = z.infer<typeof DrawingPresetSchema>;
