import z from 'zod';

export const NodeType = {
	Rectangle: 'Rectangle',
	Ellipse: 'Ellipse',
	Line: 'Line',
	Arrow: 'Arrow',
} as const;

const NodeTypeSchema = z.enum([
	NodeType.Rectangle,
	NodeType.Ellipse,
	NodeType.Line,
	NodeType.Arrow,
]);

const BaseNodeSchema = z.object({
	id: z.string(),
	type: NodeTypeSchema,
});
const BaseShapeSchema = BaseNodeSchema.extend({
	x: z.number(),
	y: z.number(),
	width: z.number(),
	height: z.number(),
	rotation: z.number(),
	skewX: z.number(),
	skewY: z.number(),
});
const BaseLineSchema = BaseNodeSchema.extend({
	points: z.array(z.number()),
});

const RectangleSchema = BaseShapeSchema.extend({
	type: z.literal(NodeType.Rectangle),
	cornerRadius: z.number(),
});
const EllipseSchema = BaseNodeSchema.extend({
	x: z.number(),
	y: z.number(),
	type: z.literal(NodeType.Ellipse),
	radiusX: z.number(),
	radiusY: z.number(),
	rotation: z.number(),
	skewX: z.number(),
	skewY: z.number(),
});
const LineSchema = BaseLineSchema.extend({
	type: z.literal(NodeType.Line),
});
const ArrowSchema = BaseLineSchema.extend({
	type: z.literal(NodeType.Arrow),
});

const NodeSchema = z.discriminatedUnion('type', [
	RectangleSchema,
	EllipseSchema,
	LineSchema,
	ArrowSchema,
]);
export const NodesArraySchema = z.array(NodeSchema);

export type Node = z.infer<typeof NodeSchema>;
export type NodeType = z.infer<typeof NodeTypeSchema>;
export type NodesArray = z.infer<typeof NodesArraySchema>;
export type RectangleNode = z.infer<typeof RectangleSchema>;
export type EllipseNode = z.infer<typeof EllipseSchema>;
export type LineNode = z.infer<typeof LineSchema>;
export type ArrowNode = z.infer<typeof ArrowSchema>;
