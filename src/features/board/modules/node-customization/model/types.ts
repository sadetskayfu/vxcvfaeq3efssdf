import { BOARD_COLOR_VALUES } from '@/features/my-boards';
import z from 'zod';

export const STROKE_WIDTH_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const STROKE_STYLE_VALUES = ['solid', 'dashed', 'dotted'] as const;
export const COLOR_VALUES = BOARD_COLOR_VALUES
export const OPACITY_VALUES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] as const;

export const OpacitySchema = z.union(OPACITY_VALUES.map(value => z.literal(value)));
export const ColorSchema = z.union(COLOR_VALUES.map(value => z.literal(value)));
export const StrokeWidthSchema = z.union(STROKE_WIDTH_VALUES.map(value => z.literal(value)));
export const StrokeStyleSchema = z.union(STROKE_STYLE_VALUES.map(value => z.literal(value)));
export const CornerRadiusSchema = z.tuple([
	z.number().min(0).max(100),
	z.number().min(0).max(100),
	z.number().min(0).max(100),
	z.number().min(0).max(100),
]);

export const ShapeStylesSchema = z.object({
	color: ColorSchema.nullable(),
	opacity: OpacitySchema,
	strokeColor: ColorSchema.nullable(),
	strokeOpacity: OpacitySchema,
	strokeWidth: StrokeWidthSchema,
	strokeStyle: StrokeStyleSchema,
    cornerRadius: CornerRadiusSchema
});

export const LineStylesSchema = z.object({
	strokeWidth: StrokeWidthSchema,
	strokeStyle: StrokeStyleSchema,
	strokeColor: ColorSchema,
	strokeOpacity: OpacitySchema,
});

export type ColorValue = z.infer<typeof ColorSchema>;
export type OpacityValue = z.infer<typeof OpacitySchema>;
export type StrokeWidthValue = z.infer<typeof StrokeWidthSchema>;
export type StrokeStyleValue = z.infer<typeof StrokeStyleSchema>;
export type CornerRadiusValue = z.infer<typeof CornerRadiusSchema>;
export type ShapeStyles = z.infer<typeof ShapeStylesSchema>;
export type LineStyles = z.infer<typeof LineStylesSchema>;

export const DEFAULT_SHAPE_STYLES: ShapeStyles = {
	color: null,
	opacity: 1,
	strokeColor: 1,
	strokeOpacity: 1,
	strokeStyle: 'solid',
	strokeWidth: 1,
    cornerRadius: [0, 0, 0, 0]
};

export const DEFAULT_LINE_STYLES: LineStyles = {
	strokeColor: 1,
	strokeOpacity: 1,
	strokeStyle: 'solid',
	strokeWidth: 1,
};

