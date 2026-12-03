import { v4 } from 'uuid';
import z from 'zod';
import { BoardNameSchema, DEFAULT_BOARD_NAME } from './board-name';

export const BoardSchema = z.object({
	id: z.string(),
	lastOpened: z.string().default(new Date().toISOString()).catch(new Date().toISOString()),
	name: BoardNameSchema,
});

export const BoardsArraySchema = z.array(BoardSchema);

export type Board = z.infer<typeof BoardSchema>;

export const DEFAULT_BOARD: Board = {
	id: v4(),
	lastOpened: new Date().toISOString(),
	name: DEFAULT_BOARD_NAME,
};
