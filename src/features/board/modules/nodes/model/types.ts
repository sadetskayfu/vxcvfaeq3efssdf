import z from 'zod';
import { CornerRadiusSchema, FrameStylesSchema, LineStylesSchema, ShapeStylesSchema, TextNodeStylesSchema } from '../../node-customization';
import { EditableValueSchema } from '@/shared/ui/editable';

export const NodeType = {
	Rectangle: 'Rectangle',
	Ellipse: 'Ellipse',
	Line: 'Line',
	Arrow: 'Arrow',
	DrawnLine: 'DrawnLine',
	Text: 'Text',
	Frame: 'Frame',
	Image: 'Image'
} as const;

const NodeTypeSchema = z.enum([
	NodeType.Rectangle,
	NodeType.Ellipse,
	NodeType.Line,
	NodeType.Arrow,
	NodeType.DrawnLine,
	NodeType.Text,
	NodeType.Frame,
	NodeType.Image,
]);

const PositionSchema = z.object({
	x: z.number(),
	y: z.number()
})

const DimensionsSchema = z.object({
	width: z.number(),
	height: z.number()
})

const LinePointSchema = z.object({ ...PositionSchema.shape, touched: z.boolean() });

const BaseShapeSchema = z.object({
	...ShapeStylesSchema.omit({cornerRadius: true}).shape,
	...PositionSchema.shape,
	...DimensionsSchema.shape,
	id: z.string(),
	rotation: z.number(),
	text: EditableValueSchema
});
const BaseLineSchema = z.object({
	...LineStylesSchema.shape,
	id: z.string(),
	points: z.array(LinePointSchema),
});
const TextSchema = z.object({
	...TextNodeStylesSchema.shape,
	...PositionSchema.shape,
	id: z.string(),
	type: z.literal(NodeType.Text),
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
	...PositionSchema.shape,
	type: z.literal(NodeType.DrawnLine),
	points: z.array(z.array(z.number())),
	scaleX: z.number(),
	scaleY: z.number(),
	rotation: z.number(),
});

const FrameSchema = z.object({
	...PositionSchema.shape,
	...DimensionsSchema.shape,
	...FrameStylesSchema.shape,
	id: z.string(),
	type: z.literal(NodeType.Frame),
})

const ImageSchema = z.object({
	...PositionSchema.shape,
	...DimensionsSchema.shape,
	id: z.string(),
	type: z.literal(NodeType.Image),
	rotation: z.number(),
	assetId: z.string().optional(),
	src: z.string().optional(),
})

const NodeSchema = z.discriminatedUnion('type', [
	FrameSchema,
	RectangleSchema,
	EllipseSchema,
	LineSchema,
	ArrowSchema,
	DrawnLineSchema,
	TextSchema,
	ImageSchema,
]);

export const NodesArraySchema = z.array(NodeSchema);

export type LinePoint = z.infer<typeof LinePointSchema>;
export type Node = z.infer<typeof NodeSchema>;
export type NodeType = z.infer<typeof NodeTypeSchema>;

export type FrameNode = z.infer<typeof FrameSchema>
export type RectangleNode = z.infer<typeof RectangleSchema>;
export type EllipseNode = z.infer<typeof EllipseSchema>;
export type ShapeNode = RectangleNode | EllipseNode;
export type LineNode = z.infer<typeof LineSchema> | z.infer<typeof ArrowSchema>;
export type DrawnLineNode = z.infer<typeof DrawnLineSchema>;
export type TextNode = z.infer<typeof TextSchema>
export type ImageNode = z.infer<typeof ImageSchema>


