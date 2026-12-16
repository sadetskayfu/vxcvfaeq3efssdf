import z from 'zod';

export const StageSchema = z.object({
	zoom: z.number().default(100).catch(100),
	position: z
		.object({
			x: z.number().default(0).catch(0),
			y: z.number().default(0).catch(0),
		})
		.default({ x: 0, y: 0 })
		.catch({ x: 0, y: 0 }),
});
