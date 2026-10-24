import { atom } from 'jotai';
import type { FigureType } from '../../../nodes';
import type { FrameKey } from '../../../frame-presets';

/* Viewport */
export const creationRectAtom = atom<{ x1: number; y1: number; x2: number; y2: number } | null>(
	null
);
export const isFigureCreationFromRectAtom = atom<boolean>(false);
export const isLineCreationFromRectAtom = atom<boolean>(false);
export const isTextCreationFromRectAtom = atom<boolean>(false);

export const draggableFigureTypeAtom = atom<FigureType | null>(null);
export const draggableFrameKeyAtom = atom<FrameKey | null>(null)

export const creationFigureTypeAtom = atom<FigureType>('rect')
export const creationFrameKeyAtom = atom<FrameKey>('print_a4_portrait')


