import z from 'zod';
import { FigureNodeStylesSchema } from './figure-node';
import { FrameNodeStylesSchema } from './frame-node';
import { LineNodeStylesSchema } from './line-node';
import { NODE_TYPE } from './node-type';
import { SectionNodeStylesSchema } from './section-node';
import { TextNodeStylesSchema } from './text-node';

export const DefaultNodeStylesSchema = z.object({
	[NODE_TYPE.Figure]: FigureNodeStylesSchema,
	[NODE_TYPE.Line]: LineNodeStylesSchema,
	[NODE_TYPE.Frame]: FrameNodeStylesSchema,
	[NODE_TYPE.Section]: SectionNodeStylesSchema,
	[NODE_TYPE.Text]: TextNodeStylesSchema,
});

export type DefaultNodeStyles = z.infer<typeof DefaultNodeStylesSchema>;
export type DefaultNodeStylesKey = keyof DefaultNodeStyles;
