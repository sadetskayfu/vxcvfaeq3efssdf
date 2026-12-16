import z from 'zod';
import { MIN_BOX_NODE_SIZE } from '@/features/board/constants';

export const NodeWidthSchema = z
	.number()
	.min(MIN_BOX_NODE_SIZE)
	.default(MIN_BOX_NODE_SIZE)
	.catch(MIN_BOX_NODE_SIZE);
export const NodeHeightSchema = z
	.number()
	.min(MIN_BOX_NODE_SIZE)
	.default(MIN_BOX_NODE_SIZE)
	.catch(MIN_BOX_NODE_SIZE);

export const NodeDimensionsSchema = z.object({
	width: NodeWidthSchema,
	height: NodeHeightSchema,
});
