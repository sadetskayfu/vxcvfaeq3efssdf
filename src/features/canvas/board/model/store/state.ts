import { atom } from 'jotai';
import type { DrawingMode, Mode, PopoverType } from '../types';

export const modeAtom = atom<Mode>('selection');
export const snapToGridAtom = atom<boolean>(true);
export const snapToObjectAtom = atom<boolean>(true);
export const showGridAtom = atom<boolean>(true);
export const showGuidelines = atom<boolean>(true);
export const lastSelectedDrawingMode = atom<DrawingMode>('pen')
export const openedPopoverAtom = atom<PopoverType | null>(null)



