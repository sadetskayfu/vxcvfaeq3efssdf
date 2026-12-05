import z from 'zod';
import { BaseNodeSchema } from './base-node';
import { NodeColorSchema } from './node-color';
import { NodeOpacitySchema } from './node-opacity';
import { NodePositionSchema } from './node-position';
import { NodeRotationSchema } from './node-rotation';
import { NodeScale } from './node-scale';
import { NodeStrokeSchema } from './node-stroke';
import { NODE_TYPE } from './node-type';

export const DrawnLineNodeStylesSchema = z.object({
	...NodeStrokeSchema.omit({ strokeColor: true }).shape,
	strokeColor: NodeColorSchema,
	opacity: NodeOpacitySchema,
});

export const DrawnLineNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	...NodeScale.shape,
	type: z.literal(NODE_TYPE.DrawnLine),
	points: z.array(z.array(z.number())),
	rotation: NodeRotationSchema,
	styles: DrawnLineNodeStylesSchema,
});

export type DrawnLineNodeStyles = z.infer<typeof DrawnLineNodeStylesSchema>;
export type DrawnLineNode = z.infer<typeof DrawnLineNodeSchema>;
