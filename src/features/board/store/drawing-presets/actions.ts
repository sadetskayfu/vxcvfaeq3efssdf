import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { myBoardsStore } from '@/features/my-boards';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { drawingPresetsAtom } from './state';
import type { DrawingPreset } from '../../model/drawing-presets';

export const setDrawingPreset = atom(
	null,
	(get, set, index: number, preset: Partial<DrawingPreset>) => {
		const drawingPresets = get(drawingPresetsAtom);
		const oldPreset = drawingPresets[index];
		const newPreset = { ...oldPreset, ...preset };

		if (isEqual(oldPreset, newPreset)) {
			return;
		}

		const updatedPresets = drawingPresets.map((preset, i) => {
			if (index === i) {
				return newPreset;
			}

			return preset;
		});

		set(drawingPresetsAtom, updatedPresets);

		const boardId = get(myBoardsStore.activeBoardIdAtom);

		if (boardId) {
			myLocalStorage.setItem({
				key: myLocalStorage.getKey([myLocalStorage.keys.DrawingPresets, boardId]),
				item: updatedPresets,
			});
		}
	}
);
