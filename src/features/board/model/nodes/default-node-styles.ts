import z from 'zod';
import { ConnectionLineNodeStylesSchema } from './connection-line-node';
import { FigureNodeStylesSchema } from './figure-node';
import { FrameNodeStylesSchema } from './frame-node';
import { ImageNodeStylesSchema } from './image-node';
import { LineNodeStylesSchema } from './line-node';
import { SectionNodeStylesSchema } from './section-node';
import { NODE_TYPE } from './shared';
import { TextNodeStylesSchema } from './text-node';

export const DefaultNodeStylesSchema = z.object({
	[NODE_TYPE.Figure]: FigureNodeStylesSchema,
	[NODE_TYPE.Line]: LineNodeStylesSchema,
	[NODE_TYPE.ConnectionLine]: ConnectionLineNodeStylesSchema,
	[NODE_TYPE.Frame]: FrameNodeStylesSchema,
	[NODE_TYPE.Section]: SectionNodeStylesSchema,
	[NODE_TYPE.Text]: TextNodeStylesSchema,
	[NODE_TYPE.Image]: ImageNodeStylesSchema,
});

export type DefaultNodeStyles = z.infer<typeof DefaultNodeStylesSchema>;
export type DefaultNodeStylesKey = keyof DefaultNodeStyles;
