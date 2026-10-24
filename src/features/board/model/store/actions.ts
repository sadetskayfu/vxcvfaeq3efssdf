import { atom } from 'jotai';
import { localStorageStore } from '@/features/local-storage';
import { nodeSelectionStore } from '../../modules/node-selection';
import { boardSettingsAtom, modeAtom } from './state';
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
