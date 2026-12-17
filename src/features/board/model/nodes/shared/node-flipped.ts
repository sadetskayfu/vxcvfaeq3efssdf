import z from 'zod';

export const NodeFlippedSchema = z.object({
	flippedX: z.boolean().default(false).catch(false),
	flippedY: z.boolean().default(false).catch(false),
});
