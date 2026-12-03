import { atom } from 'jotai';
import type { Rect2 } from '../../types';
import type { FigureType } from '../../model/nodes';
import type { FramePresetKey } from '../../model/frame-presets';

/* Viewport */
export const creationRectAtom = atom<Rect2 | null>(null);
export const isFigureCreatingFromRectAtom = atom<boolean>(false);
export const isLineCreatingFromRectAtom = atom<boolean>(false);
export const isTextCreatingFromRectAtom = atom<boolean>(false);

export const draggableFigureTypeAtom = atom<FigureType | null>(null);

export const creationFigureTypeAtom = atom<FigureType>('rect');
export const creationFramePresetKeyAtom = atom<FramePresetKey>('print_a4_portrait');
