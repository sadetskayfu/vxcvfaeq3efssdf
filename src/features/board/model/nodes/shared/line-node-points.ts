import z from 'zod';
import { MIN_LINE_NODE_LENGTH } from '@/features/board/constants';
import type { Point } from '@/features/board/utils/geometry/points';

const DEFAULT_LINE_POINTS: Point[] = [
	{ x: 0, y: 0 },
	{ x: MIN_LINE_NODE_LENGTH, y: 0 },
];

const LineNodePointSchema = z.object({
	x: z.number(),
	y: z.number(),
});

export const LineNodePointsSchema = z
	.array(LineNodePointSchema)
	.default(DEFAULT_LINE_POINTS)
	.catch(DEFAULT_LINE_POINTS);
