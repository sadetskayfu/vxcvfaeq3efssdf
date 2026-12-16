import z from 'zod';
import { NodeOptionalColorSchema } from './node-color';

export const MIN_NODE_STROKE_WIDTH = 1;
export const MAX_NODE_STROKE_WIDTH = 30;
export const NODE_STROKE_STYLE_VALUES = ['solid', 'dashed', 'dotted'] as const;
export const NodeStrokeWidthSchema = z
	.number()
	.min(MIN_NODE_STROKE_WIDTH)
	.max(MAX_NODE_STROKE_WIDTH)
	.default(MIN_NODE_STROKE_WIDTH)
	.catch(MIN_NODE_STROKE_WIDTH);
export const NodeStrokeStyleSchema = z
	.union(NODE_STROKE_STYLE_VALUES.map(value => z.literal(value)))
	.default('solid')
	.catch('solid');

export const NodeStrokeSchema = z.object({
	strokeWidth: NodeStrokeWidthSchema,
	strokeStyle: NodeStrokeStyleSchema,
	strokeColor: NodeOptionalColorSchema,
});

export type NodeStroke = z.infer<typeof NodeStrokeSchema>;
export type NodeStrokeStyle = z.infer<typeof NodeStrokeStyleSchema>;
export type NodeStrokeWidth = z.infer<typeof NodeStrokeWidthSchema>;
