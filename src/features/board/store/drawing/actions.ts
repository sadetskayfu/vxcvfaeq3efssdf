import { atom } from 'jotai';
import { boardStore } from '../board';
import { drawingToolAtom } from './state';
import type { DrawingTool } from './state';

/**
 * Включить инструмент рисования. `toggle` — повторный выбор того же инструмента возвращает к
 * выделению (как кнопки тулбара).
 */
export const selectDrawingTool = atom(
	null,
	(get, set, tool: DrawingTool, toggle: boolean = false) => {
		const isDrawingMode = get(boardStore.boardModeAtom) === 'drawing';

		if (toggle && isDrawingMode && get(drawingToolAtom) === tool) {
			set(boardStore.toggleBoardMode, 'selection');

			return;
		}

		set(drawingToolAtom, tool);

		if (!isDrawingMode) {
			set(boardStore.toggleBoardMode, 'drawing');
		}
	}
);
