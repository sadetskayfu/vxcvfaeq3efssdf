import z from 'zod';

export const MIN_LINEAR_GRADIENT_ANGLE = 0;
export const MAX_LINEAR_GRADIENT_ANGLE = 360;

export const RgbaSchema = z.object({
	r: z.number().min(0).max(255),
	g: z.number().min(0).max(255),
	b: z.number().min(0).max(255),
	a: z.number().min(0).max(1),
});

export const ColorType = {
	Solid: 'solid',
	Linear: 'linear',
	Radial: 'radial',
} as const;

export const SolidColorSchema = z.object({
	type: z.literal(ColorType.Solid),
	rgba: RgbaSchema,
});

const GradientStopSchema = z.object({
	rgba: RgbaSchema,
	position: z.number().min(0).max(100),
});

export const LinearColorSchema = z.object({
	type: z.literal(ColorType.Linear),
	angle: z.number().min(MIN_LINEAR_GRADIENT_ANGLE).max(MAX_LINEAR_GRADIENT_ANGLE),
	stops: z.array(GradientStopSchema),
});

export const RadialColorSchema = z.object({
	type: z.literal(ColorType.Radial),
	stops: z.array(GradientStopSchema),
	position: z.object({
		x: z.number().min(0).max(100),
		y: z.number().min(0).max(100),
	}),
});

export const ColorSchema = z.discriminatedUnion('type', [
	SolidColorSchema,
	LinearColorSchema,
	RadialColorSchema,
]);

export const ColorsArraySchema = z.array(ColorSchema);

export type ColorsArray = z.infer<typeof ColorsArraySchema>;
export type Color = z.infer<typeof ColorSchema>;
export type SolidColor = z.infer<typeof SolidColorSchema>;
export type LinearColor = z.infer<typeof LinearColorSchema>;
export type RadialColor = z.infer<typeof RadialColorSchema>;
export type Rgba = z.infer<typeof RgbaSchema>;
