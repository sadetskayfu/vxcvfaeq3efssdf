import { atom } from 'jotai';
import { nodeSelectionStore } from '@/features/canvas/node-selection';
import { lastSelectedDrawingMode, modeAtom } from './state';
import type { Mode } from '../types';

export const toggleMode = atom(
	null,
	(get, set, mode: Mode, toggled: boolean = true, clearSelection: boolean = true) => {
		const currentMode = get(modeAtom);

		if (clearSelection) {
			set(nodeSelectionStore.clearSelectedNodes);
		}

		console.trace()

		if (toggled && currentMode === mode) {

			set(modeAtom, 'idle');
		} else {
			set(modeAtom, mode);

			if (mode === 'pen' || mode === 'eraser' || mode === 'precision-eraser') {
				set(lastSelectedDrawingMode, mode);
			}
		}
	}
);
