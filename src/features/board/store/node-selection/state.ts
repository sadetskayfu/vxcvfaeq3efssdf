import { atom } from 'jotai';
import type { Rect2 } from '../../types';

export const candidateNodeIdsAtom = atom(new Set<string>());
export const selectionRectAtom = atom<Rect2 | null>(null);
export const isSelectingAtom = atom<boolean>(false);
