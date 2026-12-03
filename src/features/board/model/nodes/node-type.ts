import z from 'zod';

export const NodeType = {
	Figure: 'figure',
	Line: 'line',
	DrawnLine: 'drawnLine',
	Text: 'text',
	Frame: 'frame',
	Image: 'image',
} as const;

const NodeTypeSchema = z.enum([
	NodeType.Figure,
	NodeType.Line,
	NodeType.DrawnLine,
	NodeType.Text,
	NodeType.Frame,
	NodeType.Image,
]);

export type NodeType = z.infer<typeof NodeTypeSchema>;
