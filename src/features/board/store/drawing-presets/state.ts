import { atom } from 'jotai';
import type { DrawingPreset } from '../../model/drawing-presets';

export const DEFAULT_DRAWING_PRESETS: DrawingPreset[] = [
	{ fillColor: 2, strokeColor: 1, strokeStyle: 'solid', strokeWidth: 2, opacity: 1, closed: false },
	{ fillColor: 2, strokeColor: 1, strokeStyle: 'solid', strokeWidth: 2, opacity: 1, closed: false },
	{ fillColor: 2, strokeColor: 1, strokeStyle: 'solid', strokeWidth: 2, opacity: 1, closed: false },
];

export const drawingPresetsAtom = atom<DrawingPreset[]>(DEFAULT_DRAWING_PRESETS);
export const activeDrawingPresetIndexAtom = atom<number>(0);
