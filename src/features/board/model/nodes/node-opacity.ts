import z from 'zod';

export const NodeOpacitySchema = z.number().min(0).max(1)

export type NodeOpacity = z.infer<typeof NodeOpacitySchema>;
