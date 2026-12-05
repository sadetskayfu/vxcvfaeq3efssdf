import z from 'zod';
import { DrawnLineNodeSchema } from './drawn-line-node';
import { FigureNodeSchema } from './figure-node';
import { FrameNodeSchema } from './frame-node';
import { ImageNodeSchema } from './image-node';
import { LineNodeSchema } from './line-node';
import { SectionNodeSchema } from './section-node';
import { TextNodeSchema } from './text-node';
import type { NodeType } from './node-type';

const NodeSchema = z.discriminatedUnion('type', [
	FigureNodeSchema,
	LineNodeSchema,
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
