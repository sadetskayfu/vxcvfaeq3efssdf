import z from 'zod';
import { FRAME_PRESET_KEYS } from '../frame-presets';
import { BaseNodeSchema } from './base-node';
import { NodeOptionalColorSchema } from './node-color';
import { NodeDimensionsSchema } from './node-dimensions';
import { NodePositionSchema } from './node-position';
import { NODE_TYPE } from './node-type';

export const FrameNodeStylesSchema = z.object({
	fillColor: NodeOptionalColorSchema,
});

export const FrameNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	...NodeDimensionsSchema.shape,
	type: z.literal(NODE_TYPE.Frame),
	presetKey: z.literal(FRAME_PRESET_KEYS).nullable(),
	styles: FrameNodeStylesSchema,
});

export type FrameNodeStyles = z.infer<typeof FrameNodeStylesSchema>;
export type FrameNode = z.infer<typeof FrameNodeSchema>;
