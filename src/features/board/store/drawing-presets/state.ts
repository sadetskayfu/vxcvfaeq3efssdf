import { atom } from 'jotai';
import type { DrawingPreset } from '../../model/drawing-presets';

const DEFAULT_DRAWING_PRESETS: DrawingPreset[] = [
	{ strokeColor: 1, strokeStyle: 'solid', strokeWidth: 2, opacity: 1 },
	{ strokeColor: 1, strokeStyle: 'solid', strokeWidth: 4, opacity: 1 },
	{ strokeColor: 1, strokeStyle: 'solid', strokeWidth: 8, opacity: 1 },
	{ strokeColor: 2, strokeStyle: 'solid', strokeWidth: 2, opacity: 0.5 },
	{ strokeColor: 2, strokeStyle: 'solid', strokeWidth: 4, opacity: 0.5 },
	{ strokeColor: 2, strokeStyle: 'solid', strokeWidth: 8, opacity: 0.5 },
];

export const drawingPresetsAtom = atom<DrawingPreset[]>(DEFAULT_DRAWING_PRESETS);
export const activeDrawingPresetIndexAtom = atom<number>(0);
