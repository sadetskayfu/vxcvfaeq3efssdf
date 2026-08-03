import { atom } from 'jotai';
import { localStorageStore } from '@/features/local-storage';
import { isDrawingMode } from '../../helpers/is-drawing-mode';
import { isLineMode } from '../../helpers/is-line-mode';
import { isShapeMode } from '../../helpers/is-shape-mode';
import { nodeSelectionStore } from '../../modules/node-selection';
import {
	boardSettingsAtom,
	lastSelectedDrawingMode,
	lastSelectedLineMode,
	lastSelectedShapeMode,
	modeAtom,
} from './state';
import type { BoardSettings, Mode } from '../types';

export const toggleMode = atom(
	null,
	(get, set, mode: Mode, toggled: boolean = true, clearSelection: boolean = true) => {
		const currentMode = get(modeAtom);

		if (clearSelection) {
			set(nodeSelectionStore.clearSelectedNodes);
		}

		if (toggled && currentMode === mode) {
			set(modeAtom, 'idle');
		} else {
			set(modeAtom, mode);

			if (isDrawingMode(mode)) {
				set(lastSelectedDrawingMode, mode);
			}
			if (isLineMode(mode)) {
				set(lastSelectedLineMode, mode);
			}
			if (isShapeMode(mode)) {
				set(lastSelectedShapeMode, mode);
			}
		}
	}
);

export const setBoardSettings = atom(null, (_, set, settings: Partial<BoardSettings>) => {
	set(boardSettingsAtom, prev => {
		const newSettings = { ...prev, ...settings };

		localStorageStore.setBoardSettings(newSettings);

		return newSettings;
	});
});
