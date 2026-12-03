import z from 'zod';
import { MIN_NODE_SIZE } from '../../constants';

export const NodeWidthSchema = z.number().min(MIN_NODE_SIZE);
export const NodeHeightSchema = z.number().min(MIN_NODE_SIZE);

export const NodeDimensionsSchema = z.object({
	width: NodeWidthSchema,
	height: NodeHeightSchema,
});
