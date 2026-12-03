import z from 'zod';

export const NodePaddingSchema = z.object({
	paddingX: z.number().min(0),
	paddingY: z.number().min(0),
});

export type NodePadding = z.infer<typeof NodePaddingSchema>;
