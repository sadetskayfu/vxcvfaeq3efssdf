import { atom } from 'jotai';
import { nodeSelectionStore } from '../../node-selection';
import type { Mode } from './types';

export const modeAtom = atom<Mode>('selection');
export const snapToGrid = atom<boolean>(true);
export const snapToObject = atom<boolean>(true);
export const showGrid = atom<boolean>(true);
export const shapesPopoverOpen = atom<boolean>(false);
export const linesPopoverOpen = atom<boolean>(false);

export const isSelectionMode = atom(get => {
	const mode = get(modeAtom);
	return mode === 'selection';
});

export const toggleMode = atom(
	null,
	(get, set, mode: Mode, toggled: boolean = true, clearSelection: boolean = true) => {
		const currentMode = get(modeAtom);
		console.trace();
		if (toggled && currentMode === mode) {
			set(modeAtom, 'idle');

			if (clearSelection) {
				set(nodeSelectionStore.clearSelectedNodes);
			}
		} else {
			set(modeAtom, mode);

			if (clearSelection) {
				set(nodeSelectionStore.clearSelectedNodes);
			}
		}
	}
);
