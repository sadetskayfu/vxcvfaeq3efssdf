import z from 'zod';
import { BaseNodeSchema } from './base-node';
import {
	LineNodeHeadSchema,
	LineNodePointsSchema,
	LineNodeRoundedSchema,
	NODE_TYPE,
	NodeColorSchema,
	NodeOpacitySchema,
	NodeStrokeSchema,
} from './shared';

export const CONNECTION_LINE_TYPE_VALUES = ['straight', 'rectangular', 'curved'] as const;

export const ConnectionLineNodeStylesSchema = z.object({
	...NodeStrokeSchema.omit({ strokeColor: true }).shape,
	...LineNodeHeadSchema.shape,
	strokeColor: NodeColorSchema,
	opacity: NodeOpacitySchema,
	rounded: LineNodeRoundedSchema,
	subType: z
		.union(CONNECTION_LINE_TYPE_VALUES.map(value => z.literal(value)))
		.default('curved')
		.catch('curved'),
});

export const ConnectionLineNodeSchema = z.object({
	...BaseNodeSchema.shape,
	type: z.literal(NODE_TYPE.ConnectionLine).default('connectionLine').catch('connectionLine'),
	points: LineNodePointsSchema,
	from: z.string().nullable().default(null).catch(null),
	to: z.string().nullable().default(null).catch(null),
	styles: ConnectionLineNodeStylesSchema,
});

export type ConnectionLineNodeStyles = z.infer<typeof ConnectionLineNodeStylesSchema>;
export type ConnectionLineNode = z.infer<typeof ConnectionLineNodeSchema>;
export type ConnectionLineType = (typeof CONNECTION_LINE_TYPE_VALUES)[number];
