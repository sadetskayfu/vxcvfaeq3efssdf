import z from 'zod';

export const NODE_TYPE = {
	Figure: 'figure',
	Line: 'line',
	ConnectionLine: 'connectionLine',
	DrawnLine: 'drawnLine',
	Text: 'text',
	Frame: 'frame',
	Section: 'section',
	Image: 'image',
} as const;

export const NODE_TYPE_VALUES = Object.values(NODE_TYPE);

const NodeTypeSchema = z.enum(NODE_TYPE);

export type NodeType = z.infer<typeof NodeTypeSchema>;
