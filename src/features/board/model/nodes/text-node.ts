import z from 'zod';
import { INITIAL_TEXT, TextSchema } from '@/shared/ui/editable';
import { BaseNodeSchema } from './base-node';
import {
	NODE_TYPE,
	NodeDimensionsSchema,
	NodeFontSchema,
	NodeOpacitySchema,
	NodePositionSchema,
	NodeRotationSchema,
} from './shared';

export const TextNodeStylesSchema = z.object({
	...NodeFontSchema.omit({ textAlignY: true }).shape,
	opacity: NodeOpacitySchema,
});

export const TextNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	...NodeDimensionsSchema.shape,
	type: z.literal(NODE_TYPE.Text),
	rotation: NodeRotationSchema,
	text: TextSchema.default(INITIAL_TEXT).catch(INITIAL_TEXT),
	styles: TextNodeStylesSchema,
});

export type TextNodeStyles = z.infer<typeof TextNodeStylesSchema>;
export type TextNode = z.infer<typeof TextNodeSchema>;
