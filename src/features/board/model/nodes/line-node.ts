import z from 'zod';
import { BaseNodeSchema } from './base-node';
import {
	LineNodeClosedSchema,
	LineNodeHeadSchema,
	LineNodePointsSchema,
	LineNodeRoundedSchema,
	NODE_TYPE,
	NodeColorSchema,
	NodeOpacitySchema,
	NodeOptionalColorSchema,
	NodeStrokeSchema,
} from './shared';

export const LINE_TYPE_VALUES = ['straight', 'curved'] as const;

export const LineNodeStylesSchema = z.object({
	...NodeStrokeSchema.omit({ strokeColor: true }).shape,
	...LineNodeHeadSchema.shape,
	strokeColor: NodeColorSchema,
	fillColor: NodeOptionalColorSchema,
	rounded: LineNodeRoundedSchema,
	closed: LineNodeClosedSchema,
	subType: z
		.union(LINE_TYPE_VALUES.map(value => z.literal(value)))
		.default('straight')
		.catch('straight'),
	opacity: NodeOpacitySchema,
});

export const LineNodeSchema = z.object({
	...BaseNodeSchema.shape,
	type: z.literal(NODE_TYPE.Line).default('line').catch('line'),
	points: LineNodePointsSchema,
	styles: LineNodeStylesSchema,
});

export type LineNodeStyles = z.infer<typeof LineNodeStylesSchema>;
export type LineNode = z.infer<typeof LineNodeSchema>;
export type LineType = (typeof LINE_TYPE_VALUES)[number];
