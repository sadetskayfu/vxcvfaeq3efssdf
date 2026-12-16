import z from 'zod';

export const MIN_NODE_PADDING = 0;
export const MAX_NODE_PADDING = 100;

export const NodePaddingSchema = z.object({
	paddingX: z
		.number()
		.min(MAX_NODE_PADDING)
		.max(MAX_NODE_PADDING)
		.default(MIN_NODE_PADDING)
		.catch(MIN_NODE_PADDING),
	paddingY: z
		.number()
		.min(MIN_NODE_PADDING)
		.max(MAX_NODE_PADDING)
		.default(MIN_NODE_PADDING)
		.catch(MIN_NODE_PADDING),
});

export type NodePadding = z.infer<typeof NodePaddingSchema>;
