import z from 'zod';
import { DrawnLineNodeStylesSchema } from './drawn-line-node';
import { FigureNodeStylesSchema } from './figure-node';
import { FrameNodeStylesSchema } from './frame-node';
import { ImageNodeStylesSchema } from './image-node';
import { LineNodeStylesSchema } from './line-node';
import { NODE_TYPE } from './node-type';
import { SectionNodeStylesSchema } from './section-node';
import { TextNodeStylesSchema } from './text-node';

export const CopiedNodeStylesSchema = z.object({
	[NODE_TYPE.Figure]: FigureNodeStylesSchema.nullable(),
	[NODE_TYPE.Line]: LineNodeStylesSchema.nullable(),
	[NODE_TYPE.DrawnLine]: DrawnLineNodeStylesSchema.nullable(),
	[NODE_TYPE.Frame]: FrameNodeStylesSchema.nullable(),
	[NODE_TYPE.Section]: SectionNodeStylesSchema.nullable(),
	[NODE_TYPE.Image]: ImageNodeStylesSchema.nullable(),
	[NODE_TYPE.Text]: TextNodeStylesSchema.nullable(),
});

export type CopiedNodeStyles = z.infer<typeof CopiedNodeStylesSchema>;
export type CopiedNodeStylesKey = keyof CopiedNodeStyles;
