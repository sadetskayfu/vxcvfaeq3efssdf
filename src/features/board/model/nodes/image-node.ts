import z from 'zod';
import { BaseNodeSchema } from './base-node';
import { NodeCornerRadiusSchema } from './node-corner-radius';
import { NodeDimensionsSchema } from './node-dimensions';
import { NodeOpacitySchema } from './node-opacity';
import { NodePositionSchema } from './node-position';
import { NodeRotationSchema } from './node-rotation';
import { NODE_TYPE } from './node-type';

export const ImageNodeStylesSchema = z.object({
	cornerRadius: NodeCornerRadiusSchema,
	opacity: NodeOpacitySchema,
});

export const ImageNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	...NodeDimensionsSchema.shape,
	type: z.literal(NODE_TYPE.Image),
	rotation: NodeRotationSchema,
	assetId: z.string().optional(),
	src: z.string().optional(),
	styles: ImageNodeStylesSchema,
});

export type ImageNodeStyles = z.infer<typeof ImageNodeStylesSchema>;
export type ImageNode = z.infer<typeof ImageNodeSchema>;
