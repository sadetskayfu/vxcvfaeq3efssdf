import { atom } from 'jotai';
import { localStorageStore } from '@/features/local-storage';
import { drawingPresetsAtom } from './state';
import type { DrawingPreset } from '../types';

export const setDrawingPreset = atom(
	null,
	(_, set, index: number, preset: Partial<DrawingPreset>) => {
		set(drawingPresetsAtom, prev => {
			const { strokeColor, strokeOpacity, strokeStyle, strokeWidth } = preset;
			const oldPreset = prev[index];

			if (
				(strokeColor && strokeColor === oldPreset.strokeColor) ||
				(strokeOpacity && strokeOpacity === oldPreset.strokeOpacity) ||
				(strokeWidth && strokeWidth === oldPreset.strokeWidth) ||
				(strokeStyle && strokeStyle === oldPreset.strokeStyle)
			) {
				return prev;
			}

			const newPresets = prev.map((p, i) => {
				if (i === index) {
					return { ...p, ...preset };
				}
				return p;
			});

			set(localStorageStore.setDrawingPresets, { presets: newPresets, delay: 1000 });

			return newPresets;
		});
	}
);
