import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { nodesStore } from '../nodes';
import { boardModeAtom, boardSettingsAtom } from './state';
import type { BoardMode, BoardSettings } from '../../model/board';

export const toggleBoardMode = atom(
	null,
	(get, set, mode: BoardMode, toggled: boolean = false, clearSelection: boolean = true) => {
		const currentMode = get(boardModeAtom);

		if (clearSelection) {
			set(nodesStore.clearSelectedNodes);
		}

		if (toggled && currentMode === mode) {
			set(boardModeAtom, mode === 'selection' ? 'idle' : 'selection');
		} else {
			set(boardModeAtom, mode);
		}
	}
);

export const setBoardSettings = atom(null, (get, set, settings: Partial<BoardSettings>) => {
	const currentSettings = get(boardSettingsAtom);

	const newSettings = { ...currentSettings, ...settings };

	if (isEqual(currentSettings, newSettings)) {
		return;
	}

	set(boardSettingsAtom, newSettings);
	myLocalStorage.setItem({ item: newSettings, key: myLocalStorage.keys.BoardSettings });
});
