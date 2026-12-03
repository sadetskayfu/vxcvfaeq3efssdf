import z from 'zod';

export const NodeScale = z.object({
	scaleX: z.number(),
	scaleY: z.number(),
});
