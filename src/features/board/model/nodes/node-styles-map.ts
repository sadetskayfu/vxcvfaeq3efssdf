import type { DrawnLineNodeStyles } from './drawn-line-node';
import type { FigureNodeStyles } from './figure-node';
import type { FrameNodeStyles } from './frame-node';
import type { ImageNodeStyles } from './image-node';
import type { LineNodeStyles } from './line-node';
import type { NodeType } from './node-type';
import type { TextNodeStyles } from './text-node';

export type NodeStylesMap = {
	[NodeType.Figure]: FigureNodeStyles;
	[NodeType.Line]: LineNodeStyles;
	[NodeType.Frame]: FrameNodeStyles;
	[NodeType.Image]: ImageNodeStyles;
	[NodeType.Text]: TextNodeStyles;
	[NodeType.DrawnLine]: DrawnLineNodeStyles;
};
