import z from 'zod';

export const LINE_NODE_HEAD_VALUES = ['void', 'arrow', 'circle', 'square'] as const;

export const LineNodeHeadSchema = z.object({
	startHead: z
		.union(LINE_NODE_HEAD_VALUES.map(value => z.literal(value)))
		.default('void')
		.catch('void'),
	endHead: z
		.union(LINE_NODE_HEAD_VALUES.map(value => z.literal(value)))
		.default('void')
		.catch('void'),
});

export type LineNodeHead = (typeof LINE_NODE_HEAD_VALUES)[number];
