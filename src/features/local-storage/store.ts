import { atom } from 'jotai';
import z from 'zod';
import {
	DrawingPresetArraySchema,
	LineStylesSchema,
	NodesArraySchema,
	ShapeStylesSchema,
} from '../board';
import { BoardSettingsSchema } from '../board/model';
import { FrameStylesSchema, TextNodeStylesSchema } from '../board/modules/node-customization';
import { BoardColorsSchema, BoardsArraySchema, myBoardsStore } from '../my-boards';
import {
	ACTIVE_BOARD_ID_LOCAL_STORAGE_KEY,
	BOARD_SETTINGS_LOCAL_STORAGE_KEY,
	BOARDS_LOCAL_STORAGE_KEY,
	getColorsLocalStorageKey,
	getDefaultFrameStylesLocalStorageKey,
	getDefaultLineStylesLocalStorageKey,
	getDefaultShapeStylesLocalStorageKey,
	getDefaultTextNodeStylesLocalStorageKey,
	getDrawingPresetsLocalStorageKey,
	getNodesLocalStorageKey,
} from './keys';
import { loadFromLocalStorage } from './load-from-local-storage';
import type { DrawingPreset, LineStyles, Node, ShapeStyles } from '../board';
import type { BoardSettings } from '../board/model';
import type { FrameStyles, TextNodeStyles } from '../board/modules/node-customization';
import type { Board, BoardColors } from '../my-boards';

let nodesTimer: ReturnType<typeof setTimeout> | null = null;
let drawingPresetsTimer: ReturnType<typeof setTimeout> | null = null;
let defaultShapeStylesTimer: ReturnType<typeof setTimeout> | null = null;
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
	if (defaultShapeStylesTimer) {
		clearTimeout(defaultShapeStylesTimer);
		defaultShapeStylesTimer = null;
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

export const setDefaultShapeStyles = atom(
	null,
	(
		get,
		_,
		{
			shapeStyles,
			boardId,
			delay = 0,
		}: { shapeStyles: ShapeStyles; boardId?: string; delay?: number }
	) => {
		const id = boardId ?? get(myBoardsStore.activeBoardIdAtom);

		if (id) {
			if (defaultShapeStylesTimer) {
				clearTimeout(defaultShapeStylesTimer);
				defaultShapeStylesTimer = null;
			}

			if (delay > 0) {
				defaultShapeStylesTimer = setTimeout(() => {
					localStorage.setItem(
						getDefaultShapeStylesLocalStorageKey(id),
						JSON.stringify(shapeStyles)
					);
					defaultShapeStylesTimer = null;
				}, delay);
			} else {
				localStorage.setItem(getDefaultShapeStylesLocalStorageKey(id), JSON.stringify(shapeStyles));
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
			textNodeStyles,
			boardId,
			delay = 0,
		}: { textNodeStyles: TextNodeStyles; boardId?: string; delay?: number }
	) => {
		const id = boardId ?? get(myBoardsStore.activeBoardIdAtom);

		if (id) {
			if (defaultShapeStylesTimer) {
				clearTimeout(defaultShapeStylesTimer);
				defaultShapeStylesTimer = null;
			}

			if (delay > 0) {
				defaultTextNodeStylesTimer = setTimeout(() => {
					localStorage.setItem(
						getDefaultTextNodeStylesLocalStorageKey(id),
						JSON.stringify(textNodeStyles)
					);
					defaultTextNodeStylesTimer = null;
				}, delay);
			} else {
				localStorage.setItem(
					getDefaultTextNodeStylesLocalStorageKey(id),
					JSON.stringify(textNodeStyles)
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
		{ lineStyles, boardId, delay = 0 }: { lineStyles: LineStyles; boardId?: string; delay?: number }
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
		{ frameStyles, boardId, delay = 0 }: { frameStyles: FrameStyles; boardId?: string; delay?: number }
	) => {
		const id = boardId ?? get(myBoardsStore.activeBoardIdAtom);

		if (id) {
			if (defaultFrameStylesTimer) {
				clearTimeout(defaultFrameStylesTimer);
				defaultFrameStylesTimer = null;
			}

			if (delay > 0) {
				defaultFrameStylesTimer = setTimeout(() => {
					localStorage.setItem(getDefaultFrameStylesLocalStorageKey(id), JSON.stringify(frameStyles));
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
		zodSchema: LineStylesSchema,
	});
}

export function loadDefaultFrameStyles(boardId: string) {
	return loadFromLocalStorage(getDefaultFrameStylesLocalStorageKey(boardId), {
		zodSchema: FrameStylesSchema,
	});
}

export function loadDrawingPresets(boardId: string) {
	return loadFromLocalStorage(getDrawingPresetsLocalStorageKey(boardId), {
		zodSchema: DrawingPresetArraySchema,
	});
}

export function loadDefaultShapeStyles(boardId: string) {
	return loadFromLocalStorage(getDefaultShapeStylesLocalStorageKey(boardId), {
		zodSchema: ShapeStylesSchema,
	});
}
export function loadDefaultTextNodeStyles(boardId: string) {
	return loadFromLocalStorage(getDefaultTextNodeStylesLocalStorageKey(boardId), {
		zodSchema: TextNodeStylesSchema,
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
	localStorage.removeItem(getDefaultShapeStylesLocalStorageKey(boardId));
	localStorage.removeItem(getDefaultLineStylesLocalStorageKey(boardId));
	localStorage.removeItem(getDefaultTextNodeStylesLocalStorageKey(boardId));
	localStorage.removeItem(getDefaultFrameStylesLocalStorageKey(boardId));
}
