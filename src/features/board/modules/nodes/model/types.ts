import z from 'zod';
import { CornerRadiusSchema, LineStylesSchema, ShapeStylesSchema, TextNodeStylesSchema } from '../../node-customization';
import { EditableValueSchema } from '@/shared/ui/editable';

const LinePointSchema = z.object({ x: z.number(), y: z.number(), touched: z.boolean() });

export const NodeType = {
	Rectangle: 'Rectangle',
	Ellipse: 'Ellipse',
	Line: 'Line',
	Arrow: 'Arrow',
	DrawnLine: 'DrawnLine',
	Text: 'Text'
} as const;

const NodeTypeSchema = z.enum([
	NodeType.Rectangle,
	NodeType.Ellipse,
	NodeType.Line,
	NodeType.Arrow,
	NodeType.DrawnLine,
	NodeType.Text,
]);

const BaseNodeSchema = z.object({
	id: z.string(),
	type: NodeTypeSchema,
});
const BaseShapeSchema = z.object({
	...BaseNodeSchema.shape,
	...ShapeStylesSchema.omit({cornerRadius: true}).shape,
	x: z.number(),
	y: z.number(),
	width: z.number(),
	height: z.number(),
	rotation: z.number(),
	text: EditableValueSchema
});
const BaseLineSchema = z.object({
	...BaseNodeSchema.shape,
	...LineStylesSchema.shape,
	points: z.array(LinePointSchema),
});
const TextSchema = z.object({
	...BaseNodeSchema.shape,
	...TextNodeStylesSchema.shape,
	type: z.literal(NodeType.Text),
	x: z.number(),
	y: z.number(),
	width: z.number(),
	rotation: z.number(),
	text: EditableValueSchema
})

const RectangleSchema = z.object({
	...BaseShapeSchema.shape,
	type: z.literal(NodeType.Rectangle),
	cornerRadius: CornerRadiusSchema,
});
const EllipseSchema = BaseShapeSchema.omit({
	width: true,
	height: true,
}).extend({
	type: z.literal(NodeType.Ellipse),
	radiusX: z.number(),
	radiusY: z.number(),
});
const LineSchema = z.object({
	...BaseLineSchema.shape,
	type: z.literal(NodeType.Line),
});
const ArrowSchema = z.object({
	...BaseLineSchema.shape,
	type: z.literal(NodeType.Arrow),
});
const DrawnLineSchema = z.object({
	...BaseLineSchema.shape,
	type: z.literal(NodeType.DrawnLine),
	points: z.array(z.array(z.number())),
	scaleX: z.number(),
	scaleY: z.number(),
	x: z.number(),
	y: z.number(),
	rotation: z.number(),
});
const NodeSchema = z.discriminatedUnion('type', [
	RectangleSchema,
	EllipseSchema,
	LineSchema,
	ArrowSchema,
	DrawnLineSchema,
	TextSchema,
]);

export const NodesArraySchema = z.array(NodeSchema);

export type LinePoint = z.infer<typeof LinePointSchema>;
export type Node = z.infer<typeof NodeSchema>;
export type NodeType = z.infer<typeof NodeTypeSchema>;

export type RectangleShape = z.infer<typeof RectangleSchema>;
export type EllipseShape = z.infer<typeof EllipseSchema>;
export type ShapeNode = RectangleShape | EllipseShape;
export type LineNode = z.infer<typeof LineSchema> | z.infer<typeof ArrowSchema>;
export type DrawnLineNode = z.infer<typeof DrawnLineSchema>;
export type TextNode = z.infer<typeof TextSchema>

