import z from 'zod';

export const MIN_NODE_OPACITY = 0;
export const MAX_NODE_OPACITY = 1;

export const NodeOpacitySchema = z
	.number()
	.min(MIN_NODE_OPACITY)
	.max(MAX_NODE_OPACITY)
	.default(MAX_NODE_OPACITY)
	.catch(MAX_NODE_OPACITY);

export type NodeOpacity = z.infer<typeof NodeOpacitySchema>;
