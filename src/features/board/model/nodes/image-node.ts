import z from 'zod';
import { BaseNodeSchema } from './base-node';
import {
	NODE_TYPE,
	NodeCornerRadiusSchema,
	NodeDimensionsSchema,
	NodeOpacitySchema,
	NodePositionSchema,
	NodeRotationSchema,
} from './shared';

export const ImageNodeStylesSchema = z.object({
	cornerRadius: NodeCornerRadiusSchema,
	opacity: NodeOpacitySchema,
});

export const ImageNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	...NodeDimensionsSchema.shape,
	type: z.literal(NODE_TYPE.Image).default('image').catch('image'),
	rotation: NodeRotationSchema,
	assetId: z.string().nullable().default(null).catch(null),
	src: z.string().nullable().default(null).catch(null),
	styles: ImageNodeStylesSchema,
});

export type ImageNodeStyles = z.infer<typeof ImageNodeStylesSchema>;
export type ImageNode = z.infer<typeof ImageNodeSchema>;
