import z from 'zod';
import { FONT_FAMILY } from '@/shared/lib/font-manager';
import { NodeColorSchema } from './node-color';

export const NODE_TEXT_ALIGN_Y_VALUES = ['top', 'middle', 'bottom'] as const;
export const NODE_TEXT_ALIGN_X_VALUES = ['left', 'center', 'right', 'justify'] as const;
export const MIN_LINE_HEIGHT = 0.5;
export const MAX_LINE_HEIGHT = 2.5;
export const BASE_LINE_HEIGHT = 1.5;

export const NodeFontSchema = z.object({
	fontColor: NodeColorSchema,
	fontFamily: z.enum(FONT_FAMILY).default(FONT_FAMILY.ShantellSans).catch(FONT_FAMILY.ShantellSans),
	fontSize: z.number().positive().default(16).catch(16),
	lineHeight: z
		.number()
		.min(MIN_LINE_HEIGHT)
		.max(MAX_LINE_HEIGHT)
		.default(BASE_LINE_HEIGHT)
		.catch(BASE_LINE_HEIGHT),
	textAlignX: z
		.union(NODE_TEXT_ALIGN_X_VALUES.map(value => z.literal(value)))
		.default('center')
		.catch('center'),
	textAlignY: z
		.union(NODE_TEXT_ALIGN_Y_VALUES.map(value => z.literal(value)))
		.default('middle')
		.catch('middle'),
});

export type NodeFont = z.infer<typeof NodeFontSchema>;
