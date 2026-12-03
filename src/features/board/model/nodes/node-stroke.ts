import z from 'zod';
import { NodeOptionalColorSchema } from './node-color';

export const NODE_STROKE_STYLE_VALUES = ['solid', 'dashed', 'dotted'] as const;
export const NodeStrokeWidthSchema = z.number().min(0)
export const NodeStrokeStyleSchema = z.union(NODE_STROKE_STYLE_VALUES.map(value => z.literal(value)));

export const NodeStrokeSchema = z.object({
	strokeWidth: NodeStrokeWidthSchema,
	strokeStyle: NodeStrokeStyleSchema,
	strokeColor: NodeOptionalColorSchema,
});

export type NodeStroke = z.infer<typeof NodeStrokeSchema>;
export type NodeStrokeStyle = z.infer<typeof NodeStrokeStyleSchema>;
export type NodeStrokeWidth = z.infer<typeof NodeStrokeWidthSchema>;
