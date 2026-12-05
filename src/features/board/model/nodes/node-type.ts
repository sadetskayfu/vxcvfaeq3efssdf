import z from 'zod';

export const NODE_TYPE = {
	Figure: 'figure',
	Line: 'line',
	DrawnLine: 'drawnLine',
	Text: 'text',
	Frame: 'frame',
	Section: 'section',
	Image: 'image',
} as const;

export const NODE_TYPE_VALUES = Object.values(NODE_TYPE);

const NodeTypeSchema = z.enum([
	NODE_TYPE.Figure,
	NODE_TYPE.Line,
	NODE_TYPE.DrawnLine,
	NODE_TYPE.Text,
	NODE_TYPE.Frame,
	NODE_TYPE.Section,
	NODE_TYPE.Image,
]);

export type NodeType = z.infer<typeof NodeTypeSchema>;
