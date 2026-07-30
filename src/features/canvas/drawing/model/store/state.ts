import { atom } from 'jotai';
import { DEFAULT_DRAWING_PRESETS } from '../types';
import type { DrawingPreset } from '../types';

export const drawingPoints = atom<number[]>([]);
export const isDrawing = atom<boolean>(false);

export const eraserSize = atom<number>(5);
export const eraserTrailPoints = atom<{ x: number; y: number; time: number }[]>([]);
export const isErasing = atom<boolean>(false);
export const isPrecisionErasing = atom<boolean>(false);

export const activeDrawingPresetIndex = atom<number>(0);
export const drawingPresetsIndexList = atom<number[]>([0, 1, 2, 3, 4, 5, 6, 7]);
export const drawingPresets = atom<DrawingPreset[]>(DEFAULT_DRAWING_PRESETS);
