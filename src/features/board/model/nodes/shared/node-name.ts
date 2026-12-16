import z from 'zod';

export const DEFAULT_NODE_NAME = 'Node';
export const MAX_NODE_NAME_LENGTH = 30;
export const NodeNameSchema = z
	.string()
	.max(MAX_NODE_NAME_LENGTH)
	.default(DEFAULT_NODE_NAME)
	.catch(DEFAULT_NODE_NAME);
