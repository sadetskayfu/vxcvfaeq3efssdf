import type { ConnectionLineNodeStyles } from './connection-line-node';
import type { DrawnLineNodeStyles } from './drawn-line-node';
import type { FigureNodeStyles } from './figure-node';
import type { FrameNodeStyles } from './frame-node';
import type { ImageNodeStyles } from './image-node';
import type { LineNodeStyles } from './line-node';
import type { SectionNodeStyles } from './section-node';
import type { NODE_TYPE } from './shared';
import type { TextNodeStyles } from './text-node';

export type NodeStylesMap = {
	[NODE_TYPE.Figure]: FigureNodeStyles;
	[NODE_TYPE.Line]: LineNodeStyles;
	[NODE_TYPE.ConnectionLine]: ConnectionLineNodeStyles;
	[NODE_TYPE.Frame]: FrameNodeStyles;
	[NODE_TYPE.Section]: SectionNodeStyles;
	[NODE_TYPE.Image]: ImageNodeStyles;
	[NODE_TYPE.Text]: TextNodeStyles;
	[NODE_TYPE.DrawnLine]: DrawnLineNodeStyles;
};
