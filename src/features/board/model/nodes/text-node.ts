import z from 'zod';
import { RichTextValueSchema } from '@/shared/ui/editable';
import { BaseNodeSchema } from './base-node';
import { NodeWidthSchema } from './node-dimensions';
import { NodeFontSchema } from './node-font';
import { NodeOpacitySchema } from './node-opacity';
import { NodePositionSchema } from './node-position';
import { NodeRotationSchema } from './node-rotation';
import { NODE_TYPE } from './node-type';

export const TextNodeStylesSchema = z.object({
	...NodeFontSchema.omit({ textAlignY: true }).shape,
	opacity: NodeOpacitySchema,
});

export const TextNodeSchema = z.object({
	...BaseNodeSchema.shape,
	...NodePositionSchema.shape,
	type: z.literal(NODE_TYPE.Text),
	width: NodeWidthSchema,
	rotation: NodeRotationSchema,
	text: RichTextValueSchema,
	styles: TextNodeStylesSchema,
});

export type TextNodeStyles = z.infer<typeof TextNodeStylesSchema>;
export type TextNode = z.infer<typeof TextNodeSchema>;
