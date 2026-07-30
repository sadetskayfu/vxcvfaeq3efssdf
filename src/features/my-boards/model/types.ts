import z from 'zod';

export const BOARD_COLOR_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const BoardColorValueSchema = z.union(BOARD_COLOR_VALUES.map(value => z.literal(value)));
const BoardColorSchema = z.object({
	value: BoardColorValueSchema,
	rgb: z.string(),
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
		rgb: 'rgb(112, 122, 125)',
	},
	2: {
		value: 2,
		rgb: 'rgb(123, 104, 238)',
	},
	3: {
		value: 3,
		rgb: 'rgb(0, 0, 255)',
	},
	4: {
		value: 4,
		rgb: 'rgb(138, 43, 226)',
	},
	5: {
		value: 5,
		rgb: 'rgb(240, 230, 140)',
	},
	6: {
		value: 6,
		rgb: 'rgb(50, 205, 50)',
	},
	7: {
		value: 7,
		rgb: 'rgb(240, 128, 128)',
	},
	8: {
		value: 8,
		rgb: 'rgb(144, 238, 144)',
	},
	9: {
		value: 9,
		rgb: 'rgb(255, 192, 203)',
	},
};
