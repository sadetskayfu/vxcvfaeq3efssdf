import z from 'zod';

export const NodeRotationSchema = z.number().default(0).catch(0);
