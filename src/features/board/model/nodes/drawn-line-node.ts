import z from 'zod';
import { BaseNodeSchema } from './base-node';
import {
	LineNodeClosedSchema,
	LineNodePointsSchema,
	NODE_TYPE,
	NodeColorSchema,
	NodeOpacitySchema,
	NodeOptionalColorSchema,
	NodePositionSchema,
	NodeRotationSchema,
	NodeScale,
	NodeStrokeSchema,
} from './shared';

export const DrawnLineNodeStylesSchema = z.object({
	...NodeStrokeSchema.omit({ strokeColor: true }).shape,
	strokeColor: NodeColorSchema,
	fillColor: NodeOptionalColorSchema,
	opacity: NodeOpacitySchema,
	closed: LineNodeClosedSchema,
});

export const DrawnLineNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	...NodeScale.shape,
	type: z.literal(NODE_TYPE.DrawnLine).default('drawnLine').catch('drawnLine'),
	points: LineNodePointsSchema,
	rotation: NodeRotationSchema,
	styles: DrawnLineNodeStylesSchema,
});

export type DrawnLineNodeStyles = z.infer<typeof DrawnLineNodeStylesSchema>;
export type DrawnLineNode = z.infer<typeof DrawnLineNodeSchema>;
