import z from 'zod';
import { BaseNodeSchema } from './base-node';
import {
	NODE_TYPE,
	NodeClippedSchema,
	NodeDimensionsSchema,
	NodeOptionalColorSchema,
	NodePositionSchema,
} from './shared';

export const FrameNodeStylesSchema = z.object({
	fillColor: NodeOptionalColorSchema,
	clipped: NodeClippedSchema,
});

export const FrameNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	...NodeDimensionsSchema.shape,
	type: z.literal(NODE_TYPE.Frame).default('frame').catch('frame'),
	styles: FrameNodeStylesSchema,
});

export type FrameNodeStyles = z.infer<typeof FrameNodeStylesSchema>;
export type FrameNode = z.infer<typeof FrameNodeSchema>;
