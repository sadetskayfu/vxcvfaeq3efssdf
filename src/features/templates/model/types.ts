import z from 'zod';

export const TEMPLATE_COLOR_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const TemplateColorValueSchema = z.union(TEMPLATE_COLOR_VALUES.map(value => z.literal(value)));
const TempalteColorSchema = z.object({
	value: TemplateColorValueSchema,
	hex: z.string(),
});

export const TemplateSchema = z.object({
	id: z.string(),
	name: z.string(),
	colors: z.record(TemplateColorValueSchema, TempalteColorSchema),
});
export const TemplatesArraySchema = z.array(TemplateSchema);

export type Template = z.infer<typeof TemplateSchema>;
export type TemplatesArray = z.infer<typeof TemplatesArraySchema>;
export type TemplateColorValue = z.infer<typeof TemplateColorValueSchema>;
export type TemplateColor = z.infer<typeof TempalteColorSchema>;
