import z from 'zod';
import { EditableValueSchema } from '@/shared/ui/editable';
import {
	DrawnLineCustomizationSchema,
	FigureCustomizationSchema,
	FrameCustomizationSchema,
	ImageCustomizationSchema,
	LineCustomizationSchema,
	TextCustomizationSchema,
} from '../../node-customization';
import { FIGURE_TYPE_VALUES } from './constants';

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

const PositionSchema = z.object({
	x: z.number(),
	y: z.number(),
});

const DimensionsSchema = z.object({
	width: z.number(),
	height: z.number(),
});

const BaseNodeSchema = z.object({
	id: z.string(),
});
const LinePointSchema = z.object({ ...PositionSchema.shape, touched: z.boolean() });

const FigureSchema = z.object({
	...BaseNodeSchema.shape,
	...PositionSchema.shape,
	...DimensionsSchema.shape,
	...FigureCustomizationSchema.shape,
	type: z.literal(NodeType.Figure),
	subType: z.union(FIGURE_TYPE_VALUES.map(value => z.literal(value))),
	rotation: z.number(),
	text: EditableValueSchema,
});

const LineSchema = z.object({
	...BaseNodeSchema.shape,
	...LineCustomizationSchema.shape,
	type: z.literal(NodeType.Line),
	points: z.array(LinePointSchema),
});

const TextSchema = z.object({
	...BaseNodeSchema.shape,
	...TextCustomizationSchema.shape,
	...PositionSchema.shape,
	type: z.literal(NodeType.Text),
	width: z.number(),
	rotation: z.number(),
	text: EditableValueSchema,
});

const DrawnLineSchema = z.object({
	...BaseNodeSchema.shape,
	...PositionSchema.shape,
	...DrawnLineCustomizationSchema.shape,
	type: z.literal(NodeType.DrawnLine),
	points: z.array(z.array(z.number())),
	scaleX: z.number(),
	scaleY: z.number(),
	rotation: z.number(),
});

const FrameSchema = z.object({
	...BaseNodeSchema.shape,
	...PositionSchema.shape,
	...DimensionsSchema.shape,
	...FrameCustomizationSchema.shape,
	type: z.literal(NodeType.Frame),
});

const ImageSchema = z.object({
	...BaseNodeSchema.shape,
	...PositionSchema.shape,
	...DimensionsSchema.shape,
	...ImageCustomizationSchema.shape,
	type: z.literal(NodeType.Image),
	rotation: z.number(),
	assetId: z.string().optional(),
	src: z.string().optional(),
});

const NodeSchema = z.discriminatedUnion('type', [
	FigureSchema,
	LineSchema,
	FrameSchema,
	DrawnLineSchema,
	TextSchema,
	ImageSchema,
]);

export const NodesArraySchema = z.array(NodeSchema);

export type LinePoint = z.infer<typeof LinePointSchema>;
export type Node = z.infer<typeof NodeSchema>;
export type NodeType = z.infer<typeof NodeTypeSchema>;
export type FigureType = (typeof FIGURE_TYPE_VALUES)[number];
export type FigureNode = z.infer<typeof FigureSchema>;
export type LineNode = z.infer<typeof LineSchema>;
export type DrawnLineNode = z.infer<typeof DrawnLineSchema>;
export type FrameNode = z.infer<typeof FrameSchema>;
export type TextNode = z.infer<typeof TextSchema>;
export type ImageNode = z.infer<typeof ImageSchema>;
