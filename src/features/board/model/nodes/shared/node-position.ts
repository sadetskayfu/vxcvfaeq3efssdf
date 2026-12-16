import z from 'zod';

export const NodePositionSchema = z.object({
	x: z.number().default(0).catch(0),
	y: z.number().default(0).catch(0),
});
