import z from 'zod';
import { BaseNodeSchema } from './base-node';
import { NodeColorSchema } from './node-color';
import { NodeOpacitySchema } from './node-opacity';
import { NodePositionSchema } from './node-position';
import { NodeStrokeSchema } from './node-stroke';
import { NODE_TYPE } from './node-type';

export const LINE_NODE_HEAD_VALUES = ['void', 'arrow', 'circle', 'square'] as const;

export const LineNodeStylesSchema = z.object({
	...NodeStrokeSchema.omit({ strokeColor: true }).shape,
	strokeColor: NodeColorSchema,
	startHead: z.union(LINE_NODE_HEAD_VALUES.map(value => z.literal(value))),
	endHead: z.union(LINE_NODE_HEAD_VALUES.map(value => z.literal(value))),
	rounded: z.boolean(),
	opacity: NodeOpacitySchema,
});

export const LineNodeSchema = z.object({
	...BaseNodeSchema.shape,
	type: z.literal(NODE_TYPE.Line),
	points: z.array(z.object({ ...NodePositionSchema.shape, touched: z.boolean() })),
	styles: LineNodeStylesSchema,
});

export type LineNodePoint = z.infer<typeof LineNodeSchema.shape.points>[number];
export type LineNodeHead = (typeof LINE_NODE_HEAD_VALUES)[number];
export type LineNodeStyles = z.infer<typeof LineNodeStylesSchema>;
export type LineNode = z.infer<typeof LineNodeSchema>;
