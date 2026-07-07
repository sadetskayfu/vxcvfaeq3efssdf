import { atom } from 'jotai';

export const selectedNodeIdsAtom = atom(new Set<string>());
export const candidateNodeIdsAtom = atom(new Set<string>());
export const selectionRectAtom = atom<{ x1: number; x2: number; y1: number; y2: number } | null>(
	null
);
export const isSelectionAtom = atom<boolean>(false);
