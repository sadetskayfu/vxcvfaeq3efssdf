import { atom } from 'jotai';
import type { DrawingPreset } from '../../model/drawing-presets';

/** Цвета — индексы палитры (`colorPresetsStore`): 0 — зелёный, 1 — коричневый. */
export const DEFAULT_DRAWING_PRESETS: DrawingPreset[] = [
	// замкнутый тонкий: коричневый контур, зелёная заливка
	{ fillColor: 0, strokeColor: 1, strokeSize: 1, strokeWidth: 0, closed: true, opacity: 1, pressure: true },
	// открытый тонкий: просто линия, без обводки
	{ fillColor: 1, strokeColor: 1, strokeSize: 1, strokeWidth: 0, closed: false, opacity: 1, pressure: true },
	// замкнутый толстый
	{ fillColor: 0, strokeColor: 1, strokeSize: 3, strokeWidth: 0, closed: true, opacity: 1, pressure: true },
	// открытый толстый: зелёная линия с коричневой обводкой, как в демо perfect-freehand
	{ fillColor: 0, strokeColor: 1, strokeSize: 3, strokeWidth: 2, closed: false, opacity: 1, pressure: true },
];

export const drawingPresetsAtom = atom<DrawingPreset[]>(DEFAULT_DRAWING_PRESETS);
export const activeDrawingPresetIndexAtom = atom<number>(0);
