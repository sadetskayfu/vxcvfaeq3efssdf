import z from 'zod';
import { NODE_TYPE } from './shared';

const CountSchema = z.number().min(0).default(0).catch(0);

export const NodeCounterSchema = z.object({
	[NODE_TYPE.Figure]: CountSchema,
	[NODE_TYPE.Frame]: CountSchema,
	[NODE_TYPE.Section]: CountSchema,
	[NODE_TYPE.Line]: CountSchema,
	[NODE_TYPE.ConnectionLine]: CountSchema,
	[NODE_TYPE.DrawnLine]: CountSchema,
	[NODE_TYPE.Text]: CountSchema,
	[NODE_TYPE.Image]: CountSchema,
});

export type NodeCounter = z.infer<typeof NodeCounterSchema>;
