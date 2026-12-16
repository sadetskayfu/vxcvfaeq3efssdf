import z from 'zod';

export type NodeCornerRadius = [number, number, number, number];

export const MIN_NODE_CORNER_RADIUS = 0;
export const MAX_NODE_CORNER_RADIUS = 100;
export const BASE_NODE_CORNER_RADIUS: NodeCornerRadius = [
	MIN_NODE_CORNER_RADIUS,
	MIN_NODE_CORNER_RADIUS,
	MIN_NODE_CORNER_RADIUS,
	MIN_NODE_CORNER_RADIUS,
];

export const NodeCornerRadiusSchema = z
	.tuple([
		z.number().min(MIN_NODE_CORNER_RADIUS).max(MAX_NODE_CORNER_RADIUS),
		z.number().min(MIN_NODE_CORNER_RADIUS).max(MAX_NODE_CORNER_RADIUS),
		z.number().min(MIN_NODE_CORNER_RADIUS).max(MAX_NODE_CORNER_RADIUS),
		z.number().min(MIN_NODE_CORNER_RADIUS).max(MAX_NODE_CORNER_RADIUS),
	])
	.default(BASE_NODE_CORNER_RADIUS)
	.catch(BASE_NODE_CORNER_RADIUS);
