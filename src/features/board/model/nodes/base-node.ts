import { v4 } from 'uuid';
import z from 'zod';
import { NodeNameSchema } from './shared';

export const BaseNodeSchema = z.object({
	id: z.string().default(v4()).catch(v4()),
	parentId: z.string().nullable().default(null).catch(null),
	locked: z.boolean().default(false).catch(false),
	hidden: z.boolean().default(false).catch(false),
	name: NodeNameSchema,
});
