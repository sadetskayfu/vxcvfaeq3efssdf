import { atom } from 'jotai';
import { DEFAULT_DRAWING_PRESETS } from '../types';
import type { DrawingPreset } from '../types';

export const drawingPointsAtom = atom<number[]>([]);
export const isDrawingAtom = atom<boolean>(false);

export const eraserSizeAtom = atom<number>(5);
export const eraserTrailPointsAtom = atom<{ x: number; y: number; time: number }[]>([]);
export const isErasingAtom = atom<boolean>(false);
export const isPrecisionErasingAtom = atom<boolean>(false);

export const activeDrawingPresetIndexAtom = atom<number>(0);
export const drawingPresetsIndexListAtom = atom<number[]>([0, 1, 2, 3, 4, 5, 6, 7]);
export const drawingPresetsAtom = atom<DrawingPreset[]>(DEFAULT_DRAWING_PRESETS);
