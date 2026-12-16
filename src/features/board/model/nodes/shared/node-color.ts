import z from 'zod';

export const NodeColorSchema = z.number().min(0).default(0).catch(0);
export const NodeOptionalColorSchema = NodeColorSchema.nullable().default(null).catch(null);

export type NodeColor = z.infer<typeof NodeColorSchema>;
export type NodeOptionalColor = z.infer<typeof NodeOptionalColorSchema>;
