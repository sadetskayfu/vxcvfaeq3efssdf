import z from 'zod';
import { TEMPLATE_COLOR_VALUES } from '@/features/templates';

export const OPACITY = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] as const;
export const COLOR = [null, ...TEMPLATE_COLOR_VALUES] as const;
export const BORDER_WIDTH = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
//export const BORDER_STYLE = ['solid', 'dashed', 'dotted', 'double'] as const;

const OpacitySchema = z.union(OPACITY.map(value => z.literal(value)));
const ColorSchema = z.union(COLOR.map(value => z.literal(value)));
const BorderWidthSchema = z.union(BORDER_WIDTH.map(value => z.literal(value)));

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
	color: ColorSchema,
	opacity: OpacitySchema,
});
const BaseShapeSchema = BaseNodeSchema.extend({
	x: z.number(),
	y: z.number(),
	width: z.number(),
	height: z.number(),
	rotation: z.number(),
	skewX: z.number(),
	skewY: z.number(),
	borderColor: ColorSchema,
	borderOpacity: OpacitySchema,
	borderWidth: BorderWidthSchema,
});
const BaseLineSchema = BaseNodeSchema.extend({
	points: z.array(z.number()),
	size: BorderWidthSchema,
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
	borderColor: ColorSchema,
	borderOpacity: OpacitySchema,
	borderWidth: BorderWidthSchema,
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

export type BaseShape = z.infer<typeof BaseShapeSchema>;
export type RectangleShape = z.infer<typeof RectangleSchema>;
export type EllipseShape = z.infer<typeof EllipseSchema>;

export type BaseLineNode = z.infer<typeof BaseLineSchema>;
export type LineNode = z.infer<typeof LineSchema>;
export type ArrowNode = z.infer<typeof ArrowSchema>;
