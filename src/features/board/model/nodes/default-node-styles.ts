import z from 'zod';
import { FigureNodeStylesSchema } from './figure-node';
import { FrameNodeStylesSchema } from './frame-node';
import { LineNodeStylesSchema } from './line-node';
import { NodeType } from './node-type';
import { TextNodeStylesSchema } from './text-node';

export const DefaultNodeStylesSchema = z.object({
	[NodeType.Figure]: FigureNodeStylesSchema,
	[NodeType.Line]: LineNodeStylesSchema,
	[NodeType.Frame]: FrameNodeStylesSchema,
	[NodeType.Text]: TextNodeStylesSchema,
});

export type DefaultNodeStyles = z.infer<typeof DefaultNodeStylesSchema>;
export type DefaultNodeStylesKey = keyof DefaultNodeStyles;

