import { atom } from 'jotai';

export const isShapeCreationAtom = atom<boolean>(false);
export const isLineCreationAtom = atom<boolean>(false);
export const isTextCreationAtom = atom<boolean>(false);
export const creationRectAtom = atom<{ x1: number; y1: number; x2: number; y2: number } | null>(
	null
);
