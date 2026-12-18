import z from 'zod';
import { ConnectionLineNodeSchema } from './connection-line-node';
import { DrawnLineNodeSchema } from './drawn-line-node';
import { FigureNodeSchema } from './figure-node';
import { FrameNodeSchema } from './frame-node';
import { ImageNodeSchema } from './image-node';
import { LineNodeSchema } from './line-node';
import { SectionNodeSchema } from './section-node';
import { TextNodeSchema } from './text-node';
import type { NodeType } from './shared';

const NodeSchema = z.discriminatedUnion('type', [
	FigureNodeSchema,
	LineNodeSchema,
	ConnectionLineNodeSchema,
	FrameNodeSchema,
	SectionNodeSchema,
	DrawnLineNodeSchema,
	TextNodeSchema,
	ImageNodeSchema,
]);

export const NodesArraySchema = z.array(NodeSchema);

export type MyNode = z.infer<typeof NodeSchema>;
export type NodeByType<T extends NodeType> = Extract<MyNode, { type: T }>;
export type NodesById = ReadonlyMap<string, MyNode>;

