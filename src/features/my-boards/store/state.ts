import { atom } from 'jotai';
import type { Board } from '../model';

export const boardsAtom = atom<Board[]>([]);
export const activeBoardIdAtom = atom<string | null>(null);
