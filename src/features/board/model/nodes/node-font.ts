import z from 'zod';
import { FONT_FAMILIES } from '../font';
import { NodeColorSchema } from './node-color';

export const NODE_TEXT_ALIGN_Y_VALUES = ['top', 'middle', 'bottom'] as const;
export const NODE_TEXT_ALIGN_X_VALUES = ['left', 'center', 'right', 'justify'] as const;

export const NodeFontSchema = z.object({
	fontColor: NodeColorSchema,
	fontFamily: z.union(FONT_FAMILIES.map(value => z.literal(value))),
	fontSize: z.number().positive(),
	lineHeight: z.number().positive(),
	textAlignX: z.union(NODE_TEXT_ALIGN_X_VALUES.map(value => z.literal(value))),
	textAlignY: z.union(NODE_TEXT_ALIGN_Y_VALUES.map(value => z.literal(value))),
});

export type NodeFont = z.infer<typeof NodeFontSchema>;
