import z from 'zod';
import { BOARD_COLOR_VALUES } from '@/features/my-boards';

export const FONT_FAMILY_VALUES = [
	'Arial',
	'Times New Roman',
	'Calibri',
	'Cambria',
	'Verdana',
	'Georgia',
	'Impact',
	'Lucida Console',
	'Monaco'
] as const;
export const VERTICAL_TEXT_ALIGN_VALUES = ['top', 'middle', 'bottom'] as const;
export const HORIZONTAL_TEXT_ALIGN_VALUES = ['left', 'center', 'right', 'justify'] as const;
export const STROKE_WIDTH_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const STROKE_STYLE_VALUES = ['solid', 'dashed', 'dotted'] as const;
export const COLOR_VALUES = BOARD_COLOR_VALUES;
export const OPACITY_VALUES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] as const;

export const FontFamilySchema = z.union(FONT_FAMILY_VALUES.map(value => z.literal(value)));
export const VerticalTextAlignSchema = z.union(
	VERTICAL_TEXT_ALIGN_VALUES.map(value => z.literal(value))
);
export const HorizontalTextAlignSchema = z.union(
	HORIZONTAL_TEXT_ALIGN_VALUES.map(value => z.literal(value))
);
export const FontSizeSchema = z.number().min(8).max(999);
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

const LineStrokeSchema = z.object({
	strokeWidth: StrokeWidthSchema,
	strokeStyle: StrokeStyleSchema,
	strokeColor: ColorSchema,
	strokeOpacity: OpacitySchema,
})
const ShapeStrokeSchema = z.object({
	strokeColor: ColorSchema.nullable(),
	strokeOpacity: OpacitySchema,
	strokeWidth: StrokeWidthSchema,
	strokeStyle: StrokeStyleSchema,
})
const TextFontSchema = z.object({
	fontFamily: FontFamilySchema,
	fontColor: ColorSchema,
	fontSize: FontSizeSchema,
	horizontalTextAlign: HorizontalTextAlignSchema,
})
const ShapeFontSchema = z.object({
	...TextFontSchema.shape,
	verticalTextAlign: VerticalTextAlignSchema,
})

export const TextNodeStylesSchema = z.object({
	...TextFontSchema.shape
});

export const ShapeStylesSchema = z.object({
	color: ColorSchema.nullable(),
	opacity: OpacitySchema,
	cornerRadius: CornerRadiusSchema,
	...ShapeStrokeSchema.shape,
	...ShapeFontSchema.shape
});

export const FrameStylesSchema = z.object({
	fillColor: ColorSchema.nullable(),
})

export const LineStylesSchema = z.object({
	...LineStrokeSchema.shape,
});

export type ColorValue = z.infer<typeof ColorSchema>;
export type OpacityValue = z.infer<typeof OpacitySchema>;
export type StrokeWidthValue = z.infer<typeof StrokeWidthSchema>;
export type StrokeStyleValue = z.infer<typeof StrokeStyleSchema>;
export type CornerRadiusValue = z.infer<typeof CornerRadiusSchema>;
export type VerticalTextAlignValue = z.infer<typeof VerticalTextAlignSchema>;
export type HorizontalTextAlignValue = z.infer<typeof HorizontalTextAlignSchema>;
export type FontFamilyValue = z.infer<typeof FontFamilySchema>;
export type FontSizeValue = z.infer<typeof FontSizeSchema>;
export type ShapeStyles = z.infer<typeof ShapeStylesSchema>;
export type LineStyles = z.infer<typeof LineStylesSchema>;
export type TextNodeStyles = z.infer<typeof TextNodeStylesSchema>;
export type FrameStyles = z.infer<typeof FrameStylesSchema>
export type TextFont = z.infer<typeof TextFontSchema>
export type ShapeFont = z.infer<typeof ShapeFontSchema>
export type LineStroke = z.infer<typeof LineStrokeSchema>
export type ShapeStroke = z.infer<typeof ShapeStrokeSchema>

export const DEFAULT_SHAPE_STYLES: ShapeStyles = {
	color: null,
	opacity: 1,
	strokeColor: 1,
	strokeOpacity: 1,
	strokeStyle: 'solid',
	strokeWidth: 1,
	cornerRadius: [0, 0, 0, 0],
	fontFamily: 'Arial',
	fontSize: 16,
	fontColor: 1,
	horizontalTextAlign: 'center',
	verticalTextAlign: 'middle',
};

export const DEFAULT_TEXT_NODE_STYLES: TextNodeStyles = {
	fontColor: 1,
	fontFamily: 'Arial',
	fontSize: 16,
	horizontalTextAlign: 'center',
};

export const DEFAULT_LINE_STYLES: LineStyles = {
	strokeColor: 1,
	strokeOpacity: 1,
	strokeStyle: 'solid',
	strokeWidth: 1,
};

export const DEFAULT_FRAME_STYLES: FrameStyles = {
	fillColor: null
}
