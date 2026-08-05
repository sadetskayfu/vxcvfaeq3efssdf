import z from 'zod';

export const BOARD_COLOR_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const BoardColorValueSchema = z.union(BOARD_COLOR_VALUES.map(value => z.literal(value)));
const BoardColorSchema = z.object({
	value: BoardColorValueSchema,
	hex: z.string(),
});
export const BoardColorsSchema = z.record(BoardColorValueSchema, BoardColorSchema)

export const BoardSchema = z.object({
	id: z.string(),
	name: z.string(),
	lastOpened: z.string(),
});

export const BoardsArraySchema = z.array(BoardSchema);

export type Board = z.infer<typeof BoardSchema>;
export type BoardColorValue = z.infer<typeof BoardColorValueSchema>;
export type BoardColor = z.infer<typeof BoardColorSchema>;
export type BoardColors = z.infer<typeof BoardColorsSchema>

export const BOARD_DEFAULT_NAME = 'My first board';
export const BOARD_DEFAULT_COLORS: BoardColors = {
	1: {
		value: 1,
		hex: '#192ebe',
	},
	2: {
		value: 2,
		hex: '#192ebe',
	},
	3: {
		value: 3,
		hex: '#192ebe',
	},
	4: {
		value: 4,
		hex: '#192ebe',
	},
	5: {
		value: 5,
		hex: '#192ebe',
	},
	6: {
		value: 6,
		hex: '#192ebe',
	},
	7: {
		value: 7,
		hex: '#192ebe',
	},
	8: {
		value: 8,
		hex: '#192ebe',
	},
	9: {
		value: 9,
		hex: '#192ebe',
	},
};
