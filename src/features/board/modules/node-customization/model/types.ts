import z from 'zod';

export const FONT_FAMILY_VALUES = [
	'Press Start',
	'Reggae One',
	'Sansation',
	'Silkscreen',
	'Turret Road',
] as const;

export const MIN_STROKE_WIDTH = 1;
export const MAX_STROKE_WIDTH = 10;
export const STROKE_WIDTH_STEP = 1;

export const MIN_LINE_HEIGHT = 1;
export const MAX_LINE_HEIGHT = 2;
export const LINE_HEIGHT_STEP = 0.1;

export const MIN_FONT_SIZE = 8;
export const MAX_FONT_SIZE = 288;
export const FONT_SIZE_STEP = 1;

export const MIN_CORNER_RADIUS = 0;
export const MAX_CORNER_RADIUS = 100;
export const CORNER_RADIUS_STEP = 2;

export const MIN_OPACITY = 0.1
export const MAX_OPACITY = 1
export const OPACITY_STEP = 0.1

export const TEXT_ALIGN_Y_VALUES = ['top', 'middle', 'bottom'] as const;
export const TEXT_ALIGN_X_VALUES = ['left', 'center', 'right', 'justify'] as const;
export const STROKE_STYLE_VALUES = ['solid', 'dashed', 'dotted'] as const;
export const COLOR_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export const OPACITY_VALUES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] as const;
export const LINE_HEAD_VALUES = ['void', 'arrow'] as const

export const ColorSchema = z.union(COLOR_VALUES.map(value => z.literal(value)));
export const OpacitySchema = z.union(OPACITY_VALUES.map(value => z.literal(value)));
export const CornerRadiusSchema = z.tuple([
	z.number().min(MIN_CORNER_RADIUS).max(MAX_CORNER_RADIUS),
	z.number().min(MIN_CORNER_RADIUS).max(MAX_CORNER_RADIUS),
	z.number().min(MIN_CORNER_RADIUS).max(MAX_CORNER_RADIUS),
	z.number().min(MIN_CORNER_RADIUS).max(MAX_CORNER_RADIUS),
]);
export const StrokeWidthSchema = z.number().min(MIN_STROKE_WIDTH).max(MAX_STROKE_WIDTH)
export const StrokeStyleSchema = z.union(STROKE_STYLE_VALUES.map(value => z.literal(value)))

const StrokeSchema = z.object({
	strokeWidth: StrokeWidthSchema,
	strokeStyle: StrokeStyleSchema,
	strokeOpacity: OpacitySchema,
	strokeColor: ColorSchema.nullable(),
});

const FontSchema = z.object({
	fontColor: ColorSchema,
	fontFamily: z.union(FONT_FAMILY_VALUES.map(value => z.literal(value))),
	fontSize: z.number().min(MIN_FONT_SIZE).max(MAX_FONT_SIZE),
	lineHeight: z.number().min(MIN_LINE_HEIGHT).max(MAX_LINE_HEIGHT),
	textAlignX: z.union(TEXT_ALIGN_X_VALUES.map(value => z.literal(value))),
	textAlignY: z.union(TEXT_ALIGN_Y_VALUES.map(value => z.literal(value))),
});

export const FigureCustomizationSchema = z.object({
	...StrokeSchema.shape,
	...FontSchema.shape,
	fillColor: ColorSchema.nullable(),
	fillOpacity: OpacitySchema,
	opacity: OpacitySchema,
	cornerRadius: CornerRadiusSchema.optional()
});

export const DrawnLineCustomizationSchema = z.object({
	...StrokeSchema.omit({ strokeColor: true }).shape,
	strokeColor: ColorSchema,
})

export const LineCustomizationSchema = z.object({
	...StrokeSchema.omit({ strokeColor: true }).shape,
	strokeColor: ColorSchema,
	startHead: z.union(LINE_HEAD_VALUES.map(value => z.literal(value))),
	endHead: z.union(LINE_HEAD_VALUES.map(value => z.literal(value))),
	rounded: z.boolean()
});

export const TextCustomizationSchema = z.object({
	...FontSchema.omit({ textAlignY: true }).shape,
});

export const ImageCustomizationSchema = z.object({
	cornerRadius: CornerRadiusSchema,
	opacity: OpacitySchema,
});

export const FrameCustomizationSchema = z.object({
	fillColor: ColorSchema.nullable(),
});

export type ColorValue = z.infer<typeof ColorSchema>;
export type OpacityValue = z.infer<typeof OpacitySchema>;
export type CornerRadiusValue = z.infer<typeof CornerRadiusSchema>;
export type StrokeStyleValue = z.infer<typeof StrokeSchema>['strokeStyle']
export type FontFamilyValue = z.infer<typeof FontSchema>['fontFamily']
export type TextAlignXValue = z.infer<typeof FontSchema>['textAlignX']
export type TextAlignYValue = z.infer<typeof FontSchema>['textAlignY']

export type FigureCustomization = z.infer<typeof FigureCustomizationSchema>;
export type LineCustomization = z.infer<typeof LineCustomizationSchema>;
export type TextCustomization = z.infer<typeof TextCustomizationSchema>;
export type FrameCustomization = z.infer<typeof FrameCustomizationSchema>;
export type ImageCustomization = z.infer<typeof ImageCustomizationSchema>;
export type DrawnLineCustomization = z.infer<typeof DrawnLineCustomizationSchema>

export const DEFAULT_FIGURE_STYLES: FigureCustomization = {
	fillColor: null,
	fillOpacity: 1,
	opacity: 1,
	strokeColor: 1,
	strokeOpacity: 1,
	strokeStyle: 'solid',
	strokeWidth: 1,
	cornerRadius: [0, 0, 0, 0],
	fontFamily: 'Turret Road',
	fontSize: 16,
	fontColor: 1,
	lineHeight: 1.2,
	textAlignX: 'center',
	textAlignY: 'middle',
};

export const DEFAULT_TEXT_STYLES: TextCustomization = {
	fontColor: 1,
	fontFamily: 'Turret Road',
	fontSize: 16,
	textAlignX: 'center',
	lineHeight: 1.2
};

export const DEFAULT_LINE_STYLES: LineCustomization = {
	strokeColor: 1,
	strokeOpacity: 1,
	strokeStyle: 'solid',
	strokeWidth: 1,
	rounded: true,
	startHead: 'void',
	endHead: 'void',
};

export const DEFAULT_FRAME_STYLES: FrameCustomization = {
	fillColor: null,
};

export const DEFAULT_IMAGE_STYLES: ImageCustomization = {
	cornerRadius: [0, 0, 0, 0],
	opacity: 1,
}