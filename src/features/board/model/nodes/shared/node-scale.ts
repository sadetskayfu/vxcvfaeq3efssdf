import z from 'zod';

export const NodeScale = z.object({
	scaleX: z.number().default(1).catch(1),
	scaleY: z.number().default(1).catch(1),
});
