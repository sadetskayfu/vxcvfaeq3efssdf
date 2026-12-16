import z from 'zod';

export const LineNodeClosedSchema = z.boolean().default(false).catch(false);
