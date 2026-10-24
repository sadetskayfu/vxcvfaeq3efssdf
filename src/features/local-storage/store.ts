import { atom } from 'jotai';
import z from 'zod';
import { DrawingPresetArraySchema, LineCustomizationSchema, NodesArraySchema } from '../board';
import { BoardSettingsSchema } from '../board/model';
import {
	FigureCustomizationSchema,
	FrameCustomizationSchema,
	TextCustomizationSchema,
} from '../board/modules/node-customization';
import { BoardColorsSchema, BoardsArraySchema, myBoardsStore } from '../my-boards';
import {
	ACTIVE_BOARD_ID_LOCAL_STORAGE_KEY,
	BOARD_SETTINGS_LOCAL_STORAGE_KEY,
	BOARDS_LOCAL_STORAGE_KEY,
	getColorsLocalStorageKey,
	getDefaultFigureStylesLocalStorageKey,
	getDefaultFrameStylesLocalStorageKey,
	getDefaultLineStylesLocalStorageKey,
	getDefaultTextNodeStylesLocalStorageKey,
	getDrawingPresetsLocalStorageKey,
	getNodesLocalStorageKey,
} from './keys';
import { loadFromLocalStorage } from './load-from-local-storage';
import type { DrawingPreset, FigureCustomization, Node } from '../board';
import type { BoardSettings } from '../board/model';
import type {
	FrameCustomization,
	LineCustomization,
	TextCustomization,
} from '../board/modules/node-customization';
import type { Board, BoardColors } from '../my-boards';

let nodesTimer: ReturnType<typeof setTimeout> | null = null;
let drawingPresetsTimer: ReturnType<typeof setTimeout> | null = null;
let defaultFigureStylesTimer: ReturnType<typeof setTimeout> | null = null;
let defaultLineStylesTimer: ReturnType<typeof setTimeout> | null = null;
let defaultTextNodeStylesTimer: ReturnType<typeof setTimeout> | null = null;
let defaultFrameStylesTimer: ReturnType<typeof setTimeout> | null = null;
let colorsTimer: ReturnType<typeof setTimeout> | null = null;

export function clearDebounceTimers() {
	if (nodesTimer) {
		clearTimeout(nodesTimer);
		nodesTimer = null;
	}
	if (drawingPresetsTimer) {
		clearTimeout(drawingPresetsTimer);
		drawingPresetsTimer = null;
	}
	if (defaultFigureStylesTimer) {
		clearTimeout(defaultFigureStylesTimer);
		defaultFigureStylesTimer = null;
	}
	if (defaultLineStylesTimer) {
		clearTimeout(defaultLineStylesTimer);
		defaultLineStylesTimer = null;
	}
	if (defaultTextNodeStylesTimer) {
		clearTimeout(defaultTextNodeStylesTimer);
		defaultTextNodeStylesTimer = null;
	}
	if (defaultFrameStylesTimer) {
		clearTimeout(defaultFrameStylesTimer);
		defaultFrameStylesTimer = null;
	}
	if (colorsTimer) {
		clearTimeout(colorsTimer);
		colorsTimer = null;
	}
}

export function setBoards(boards: Board[]) {
	localStorage.setItem(BOARDS_LOCAL_STORAGE_KEY, JSON.stringify(boards));
}
export function setBoardSettings(boardSettings: BoardSettings) {
	localStorage.setItem(BOARD_SETTINGS_LOCAL_STORAGE_KEY, JSON.stringify(boardSettings));
}

export function setActiveBoardId(boardId: string) {
	localStorage.setItem(ACTIVE_BOARD_ID_LOCAL_STORAGE_KEY, JSON.stringify(boardId));
}

/**
 * Bitmaps are stored inside Image nodes as data URLs, so a board can outgrow the
 * localStorage quota. A failed write must not abort the node update itself: the
 * board keeps working for the session and only the persistence is lost.
 */
function writeNodes(key: string, nodes: Node[]) {
	try {
		localStorage.setItem(key, JSON.stringify(nodes));
	} catch (error) {
		console.warn('Failed to persist the board nodes', error);
	}
}

export const setNodes = atom(
	null,
	(get, _, { nodes, boardId, delay = 0 }: { nodes: Node[]; boardId?: string; delay?: number }) => {
		const id = boardId ?? get(myBoardsStore.activeBoardIdAtom);

		if (id) {
			if (nodesTimer) {
				clearTimeout(nodesTimer);
				nodesTimer = null;
			}

			if (delay > 0) {
				nodesTimer = setTimeout(() => {
					writeNodes(getNodesLocalStorageKey(id), nodes);
					nodesTimer = null;
				}, delay);
			} else {
				writeNodes(getNodesLocalStorageKey(id), nodes);
			}
		}
	}
);

export const setColors = atom(
	null,
	(
		get,
		_,
		{ colors, boardId, delay = 0 }: { colors: BoardColors; boardId?: string; delay?: number }
	) => {
		const id = boardId ?? get(myBoardsStore.activeBoardIdAtom);

		if (id) {
			if (colorsTimer) {
				clearTimeout(colorsTimer);
				colorsTimer = null;
			}

			if (delay > 0) {
				colorsTimer = setTimeout(() => {
					localStorage.setItem(getColorsLocalStorageKey(id), JSON.stringify(colors));
					colorsTimer = null;
				}, delay);
			} else {
				localStorage.setItem(getColorsLocalStorageKey(id), JSON.stringify(colors));
			}
		}
	}
);

export const setDrawingPresets = atom(
	null,
	(
		get,
		_,
		{ presets, boardId, delay = 0 }: { presets: DrawingPreset[]; boardId?: string; delay?: number }
	) => {
		const id = boardId ?? get(myBoardsStore.activeBoardIdAtom);

		if (id) {
			if (drawingPresetsTimer) {
				clearTimeout(drawingPresetsTimer);
				drawingPresetsTimer = null;
			}

			if (delay > 0) {
				drawingPresetsTimer = setTimeout(() => {
					localStorage.setItem(getDrawingPresetsLocalStorageKey(id), JSON.stringify(presets));
					drawingPresetsTimer = null;
				}, delay);
			} else {
				localStorage.setItem(getDrawingPresetsLocalStorageKey(id), JSON.stringify(presets));
			}
		}
	}
);

export const setDefaultFigureStyles = atom(
	null,
	(
		get,
		_,
		{
			figureStyles,
			boardId,
			delay = 0,
		}: { figureStyles: FigureCustomization; boardId?: string; delay?: number }
	) => {
		const id = boardId ?? get(myBoardsStore.activeBoardIdAtom);

		if (id) {
			if (defaultFigureStylesTimer) {
				clearTimeout(defaultFigureStylesTimer);
				defaultFigureStylesTimer = null;
			}

			if (delay > 0) {
				defaultFigureStylesTimer = setTimeout(() => {
					localStorage.setItem(
						getDefaultFigureStylesLocalStorageKey(id),
						JSON.stringify(figureStyles)
					);
					defaultFigureStylesTimer = null;
				}, delay);
			} else {
				localStorage.setItem(
					getDefaultFigureStylesLocalStorageKey(id),
					JSON.stringify(figureStyles)
				);
			}
		}
	}
);

export const setDefaultTextNodeStyles = atom(
	null,
	(
		get,
		_,
		{
			textStyles,
			boardId,
			delay = 0,
		}: { textStyles: TextCustomization; boardId?: string; delay?: number }
	) => {
		const id = boardId ?? get(myBoardsStore.activeBoardIdAtom);

		if (id) {
			if (defaultTextNodeStylesTimer) {
				clearTimeout(defaultTextNodeStylesTimer);
				defaultTextNodeStylesTimer = null;
			}

			if (delay > 0) {
				defaultTextNodeStylesTimer = setTimeout(() => {
					localStorage.setItem(
						getDefaultTextNodeStylesLocalStorageKey(id),
						JSON.stringify(textStyles)
					);
					defaultTextNodeStylesTimer = null;
				}, delay);
			} else {
				localStorage.setItem(
					getDefaultTextNodeStylesLocalStorageKey(id),
					JSON.stringify(textStyles)
				);
			}
		}
	}
);

export const setDefaultLineStyles = atom(
	null,
	(
		get,
		_,
		{
			lineStyles,
			boardId,
			delay = 0,
		}: { lineStyles: LineCustomization; boardId?: string; delay?: number }
	) => {
		const id = boardId ?? get(myBoardsStore.activeBoardIdAtom);

		if (id) {
			if (defaultLineStylesTimer) {
				clearTimeout(defaultLineStylesTimer);
				defaultLineStylesTimer = null;
			}

			if (delay > 0) {
				defaultLineStylesTimer = setTimeout(() => {
					localStorage.setItem(getDefaultLineStylesLocalStorageKey(id), JSON.stringify(lineStyles));
					defaultLineStylesTimer = null;
				}, delay);
			} else {
				localStorage.setItem(getDefaultLineStylesLocalStorageKey(id), JSON.stringify(lineStyles));
			}
		}
	}
);

export const setDefaultFrameStyles = atom(
	null,
	(
		get,
		_,
		{
			frameStyles,
			boardId,
			delay = 0,
		}: { frameStyles: FrameCustomization; boardId?: string; delay?: number }
	) => {
		const id = boardId ?? get(myBoardsStore.activeBoardIdAtom);

		if (id) {
			if (defaultFrameStylesTimer) {
				clearTimeout(defaultFrameStylesTimer);
				defaultFrameStylesTimer = null;
			}

			if (delay > 0) {
				defaultFrameStylesTimer = setTimeout(() => {
					localStorage.setItem(
						getDefaultFrameStylesLocalStorageKey(id),
						JSON.stringify(frameStyles)
					);
					defaultFrameStylesTimer = null;
				}, delay);
			} else {
				localStorage.setItem(getDefaultFrameStylesLocalStorageKey(id), JSON.stringify(frameStyles));
			}
		}
	}
);

export function loadBoards() {
	return loadFromLocalStorage(BOARDS_LOCAL_STORAGE_KEY, {
		zodSchema: BoardsArraySchema,
	});
}

export function loadActiveBoardId() {
	return loadFromLocalStorage(ACTIVE_BOARD_ID_LOCAL_STORAGE_KEY, {
		zodSchema: z.string(),
	});
}

export function loadNodes(boardId: string) {
	return loadFromLocalStorage(getNodesLocalStorageKey(boardId), {
		zodSchema: NodesArraySchema,
	});
}

export function loadColors(boardId: string) {
	return loadFromLocalStorage(getColorsLocalStorageKey(boardId), {
		zodSchema: BoardColorsSchema,
	});
}

export function loadDefaultLineStyles(boardId: string) {
	return loadFromLocalStorage(getDefaultLineStylesLocalStorageKey(boardId), {
		zodSchema: LineCustomizationSchema,
	});
}

export function loadDefaultFrameStyles(boardId: string) {
	return loadFromLocalStorage(getDefaultFrameStylesLocalStorageKey(boardId), {
		zodSchema: FrameCustomizationSchema,
	});
}

export function loadDrawingPresets(boardId: string) {
	return loadFromLocalStorage(getDrawingPresetsLocalStorageKey(boardId), {
		zodSchema: DrawingPresetArraySchema,
	});
}

export function loadDefaultFigureStyles(boardId: string) {
	return loadFromLocalStorage(getDefaultFigureStylesLocalStorageKey(boardId), {
		zodSchema: FigureCustomizationSchema,
	});
}
export function loadDefaultTextNodeStyles(boardId: string) {
	return loadFromLocalStorage(getDefaultTextNodeStylesLocalStorageKey(boardId), {
		zodSchema: TextCustomizationSchema,
	});
}
export function loadBoardSettings() {
	return loadFromLocalStorage(BOARD_SETTINGS_LOCAL_STORAGE_KEY, {
		zodSchema: BoardSettingsSchema,
	});
}

export function removeBoardDependencies(boardId: string) {
	localStorage.removeItem(getNodesLocalStorageKey(boardId));
	localStorage.removeItem(getColorsLocalStorageKey(boardId));
	localStorage.removeItem(getDrawingPresetsLocalStorageKey(boardId));
	localStorage.removeItem(getDefaultFigureStylesLocalStorageKey(boardId));
	localStorage.removeItem(getDefaultLineStylesLocalStorageKey(boardId));
	localStorage.removeItem(getDefaultTextNodeStylesLocalStorageKey(boardId));
	localStorage.removeItem(getDefaultFrameStylesLocalStorageKey(boardId));
}
