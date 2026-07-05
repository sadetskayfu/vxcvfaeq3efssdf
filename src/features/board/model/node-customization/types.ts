import { TEMPLATE_COLOR_VALUES } from '@/features/templates';
import z from 'zod';

export const NODE_BACKGROUND_ID = 'node-background'
export const NODE_BORDER_ID = 'node-border'
export const NODE_CONTENT_ID = 'node-content'

export const OPACITY = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;
export const COLOR = [null, ...TEMPLATE_COLOR_VALUES] as const;
export const BORDER_STYLE = ['solid', 'dashed', 'dotted', 'double'] as const;

export const ColorSchema = z.union(COLOR.map(value => z.literal(value)));
const OpacitySchema = z.union(OPACITY.map(value => z.literal(value)));
const BorderStyleSchema = z.enum(BORDER_STYLE)
const BorderSchema = z.object({
	color: ColorSchema,
	opacity: OpacitySchema,
	style: BorderStyleSchema,
	thickness: z.number().int().positive().min(1).max(10),
	rounded: z.number().int().min(0).max(100),
});
const BackgroundSchema = z.object({
	color: ColorSchema,
	opacity: OpacitySchema,
});

export const BaseNodeCustomizationSchema = z.object({
	background: BackgroundSchema,
	border: BorderSchema,
});

export type BaseNodeCustomization = z.infer<typeof BaseNodeCustomizationSchema>;
export type Border = z.infer<typeof BorderSchema>;
export type BorderKeys = keyof Border;
export type Background = z.infer<typeof BackgroundSchema>;
export type BackgroundKeys = keyof Background
export type Color = z.infer<typeof ColorSchema>;
export type Opacity = z.infer<typeof OpacitySchema>;
export type BorderStyle = z.infer<typeof BorderStyleSchema>

export const DEFAULT_BACKGROUND: Background = {
	color: null,
	opacity: 100,
};
export const DEFAULT_BORDER: Border = {
	color: 1,
	opacity: 100,
	rounded: 0,
	thickness: 1,
	style: 'solid',
};
