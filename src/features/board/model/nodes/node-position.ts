import z from 'zod';

export const NodePositionSchema = z.object({
	x: z.number(),
	y: z.number(),
});
