import z from 'zod';

export const NodeClippedSchema = z.boolean().default(true).catch(true);
