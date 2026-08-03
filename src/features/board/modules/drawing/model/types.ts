import z from 'zod';
import {
	ColorSchema,
	OpacitySchema,
	StrokeStyleSchema,
	StrokeWidthSchema,
} from '../../node-customization';

export const DrawingPresetSchema = z.object({
	strokeColor: ColorSchema,
	strokeOpacity: OpacitySchema,
	strokeWidth: StrokeWidthSchema,
	strokeStyle: StrokeStyleSchema,
});
export const DrawingPresetArraySchema = z.array(DrawingPresetSchema);

export type DrawingPreset = z.infer<typeof DrawingPresetSchema>;

const DEFAULT_DRAWING_PRESET: DrawingPreset = {
	strokeColor: 1,
	strokeOpacity: 1,
	strokeStyle: 'solid',
	strokeWidth: 2,
};

export const DEFAULT_DRAWING_PRESETS: DrawingPreset[] = [
	DEFAULT_DRAWING_PRESET,
	DEFAULT_DRAWING_PRESET,
	DEFAULT_DRAWING_PRESET,
	DEFAULT_DRAWING_PRESET,
	DEFAULT_DRAWING_PRESET,
	DEFAULT_DRAWING_PRESET,
	DEFAULT_DRAWING_PRESET,
	DEFAULT_DRAWING_PRESET,
];
