import z from "zod";

export const NodeType = {
    Shape: 'shape',
} as const;

const NodeTypeSchema = z.enum([NodeType.Shape]);

const BaseNodeSchema = z.object({
    id: z.string(),
    type: NodeTypeSchema,
    x: z.number(),
    y: z.number(),
    width: z.number(),
    height: z.number(),
    rotation: z.number(),
    skewX: z.number(),
    skewY: z.number()
    // customization
});

const ShapeNodeSchema = BaseNodeSchema.extend({
    type: z.literal(NodeType.Shape)
});


const NodeSchema = z.discriminatedUnion('type', [ShapeNodeSchema]);
export const NodesArraySchema = z.array(NodeSchema);

export type Node = z.infer<typeof NodeSchema>;
export type NodeType = z.infer<typeof NodeTypeSchema>;
export type ShapeNode = z.infer<typeof ShapeNodeSchema>;
export type NodesArray = z.infer<typeof NodesArraySchema>;