import z from 'zod';
import {
	NodeColorSchema,
	NodeOpacitySchema,
	NodeStrokeStyleSchema,
	NodeStrokeWidthSchema,
} from '../nodes';

export const DrawingPresetSchema = z.object({
	strokeColor: NodeColorSchema,
	strokeWidth: NodeStrokeWidthSchema,
	strokeStyle: NodeStrokeStyleSchema,
	opacity: NodeOpacitySchema,
});
export const DrawingPresetArraySchema = z.array(DrawingPresetSchema).max(6);

export type DrawingPreset = z.infer<typeof DrawingPresetSchema>;


