import z from 'zod';
import { DrawnLineNodeStylesSchema } from './drawn-line-node';
import { FigureNodeStylesSchema } from './figure-node';
import { FrameNodeStylesSchema } from './frame-node';
import { ImageNodeStylesSchema } from './image-node';
import { LineNodeStylesSchema } from './line-node';
import { NodeType } from './node-type';
import { TextNodeStylesSchema } from './text-node';

export const CopiedNodeStylesSchema = z.object({
	[NodeType.Figure]: FigureNodeStylesSchema.nullable(),
	[NodeType.Line]: LineNodeStylesSchema.nullable(),
	[NodeType.DrawnLine]: DrawnLineNodeStylesSchema.nullable(),
	[NodeType.Frame]: FrameNodeStylesSchema.nullable(),
	[NodeType.Image]: ImageNodeStylesSchema.nullable(),
	[NodeType.Text]: TextNodeStylesSchema.nullable(),
});

export type CopiedNodeStyles = z.infer<typeof CopiedNodeStylesSchema>;
export type CopiedNodeStylesKey = keyof CopiedNodeStyles;

