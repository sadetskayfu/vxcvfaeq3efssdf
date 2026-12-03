import z from 'zod';

export const NodeCornerRadiusSchema = z.tuple([
	z.number().min(0),
	z.number().min(0),
	z.number().min(0),
	z.number().min(0),
]);

export type NodeCornerRadius = z.infer<typeof NodeCornerRadiusSchema>;
