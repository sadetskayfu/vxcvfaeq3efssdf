import z from 'zod';
import { BaseNodeSchema } from './base-node';
import {
	NODE_TYPE,
	NodeClippedSchema,
	NodeCornerRadiusSchema,
	NodeDimensionsSchema,
	NodeOpacitySchema,
	NodeOptionalColorSchema,
	NodePositionSchema,
	NodeStrokeSchema,
} from './shared';

export const SectionNodeStylesSchema = z.object({
	fillColor: NodeOptionalColorSchema,
	cornerRadius: NodeCornerRadiusSchema,
	opacity: NodeOpacitySchema,
	clipped: NodeClippedSchema,
	...NodeStrokeSchema.shape,
});

export const SectionNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	...NodeDimensionsSchema.shape,
	type: z.literal(NODE_TYPE.Section).default('section').catch('section'),
	styles: SectionNodeStylesSchema,
});

export type SectionNodeStyles = z.infer<typeof SectionNodeStylesSchema>;
export type SectionNode = z.infer<typeof SectionNodeSchema>;
