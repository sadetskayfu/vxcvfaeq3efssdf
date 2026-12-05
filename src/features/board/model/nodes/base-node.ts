import z from 'zod';

export const BaseNodeSchema = z.object({
	id: z.string(),
    parentId: z.string().nullable().default(null),
    locked: z.boolean().default(false),
    visible: z.boolean().default(true)
});
