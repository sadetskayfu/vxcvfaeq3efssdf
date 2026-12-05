import z from 'zod';
import { BaseNodeSchema } from './base-node';
import { NodeOptionalColorSchema } from './node-color';
import { NodeCornerRadiusSchema } from './node-corner-radius';
import { NodeDimensionsSchema } from './node-dimensions';
import { NodeOpacitySchema } from './node-opacity';
import { NodePositionSchema } from './node-position';
import { NodeStrokeSchema } from './node-stroke';
import { NODE_TYPE } from './node-type';

export const SectionNodeStylesSchema = z.object({
	fillColor: NodeOptionalColorSchema,
	cornerRadius: NodeCornerRadiusSchema,
	opacity: NodeOpacitySchema,
	...NodeStrokeSchema.shape,
});

export const SectionNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	...NodeDimensionsSchema.shape,
	type: z.literal(NODE_TYPE.Section),
	styles: SectionNodeStylesSchema,
});

export type SectionNodeStyles = z.infer<typeof SectionNodeStylesSchema>;
export type SectionNode = z.infer<typeof SectionNodeSchema>;
