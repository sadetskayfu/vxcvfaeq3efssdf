import z from 'zod';

export const DEFAULT_BOARD_NAME = 'My first board';
export const MAX_BOARD_NAME_LENGTH = 30;

export const BoardNameSchema = z
	.string()
	.max(MAX_BOARD_NAME_LENGTH)
	.default(DEFAULT_BOARD_NAME)
	.catch(DEFAULT_BOARD_NAME);
