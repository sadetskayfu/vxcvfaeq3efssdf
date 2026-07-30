import { atom } from 'jotai';
import { BOARD_DEFAULT_COLORS, type Board, type BoardColors } from '../types';

export const boardsAtom = atom<Board[]>([]);
export const activeBoardIdAtom = atom<string | null>(null);
export const boardColorsAtom = atom<BoardColors>(BOARD_DEFAULT_COLORS)
