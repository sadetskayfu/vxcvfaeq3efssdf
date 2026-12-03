import { atom } from 'jotai';
import { v4 } from 'uuid';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { activeBoardIdAtom, boardsAtom } from './state';
import type { Board } from '../model';

// const onBoardChange = atom(null, (_, set, boardId: string) => {
// 	historyStore.clearDebounceTimer();
// 	localStorageStore.clearDebounceTimers();
// 	localStorageStore.setActiveBoardId(boardId);

// 	const nodes = localStorageStore.loadNodes(boardId) || [];
// 	const colors = localStorageStore.loadColors(boardId) || BOARD_DEFAULT_COLORS;
// 	const drawingPresets = localStorageStore.loadDrawingPresets(boardId) || DEFAULT_DRAWING_PRESETS;
// 	const defaultFigureStyles =
// 		localStorageStore.loadDefaultFigureStyles(boardId) || DEFAULT_FIGURE_STYLES;
// 	const defaultLineStyles = localStorageStore.loadDefaultLineStyles(boardId) || DEFAULT_LINE_STYLES;
// 	const defaultTextNodeStyles = localStorageStore.loadDefaultTextNodeStyles(boardId) || DEFAULT_TEXT_STYLES
// 	const defaultFrameStyles = localStorageStore.loadDefaultFrameStyles(boardId) || DEFAULT_FRAME_STYLES

// 	set(boardStore.modeAtom, 'selection');
// 	set(zoomStore.resetZoom);
// 	set(panStore.resetStagePosition);
// 	set(nodeSelectionStore.clearSelectedNodes);
// 	set(historyStore.historyAtom, [nodes]);
// 	set(historyStore.historyIndexAtom, 0);
// 	set(nodesStore.nodesAtom, nodes);
// 	set(nodeCustomizationStore.defaultFigureStylesAtom, defaultFigureStyles);
// 	set(nodeCustomizationStore.defaultLineStylesAtom, defaultLineStyles);
// 	set(nodeCustomizationStore.defaultTextNodeStylesAtom, defaultTextNodeStyles);
// 	set(nodeCustomizationStore.defaultFrameStylesAtom, defaultFrameStyles);
// 	set(drawingStore.drawingPresetsAtom, drawingPresets);
// 	set(boardColorsAtom, colors);
// });

export const selectBoard = atom(null, (get, set, boardId: string) => {
	const activeboardId = get(activeBoardIdAtom);

	if (activeboardId && activeboardId === boardId) {
		return;
	}

	const boards = get(boardsAtom);

	const updatedBoards = boards.map(board => {
		if (board.id === boardId) {
			return { ...board, lastOpened: new Date().toISOString() };
		}

		return board;
	});

	set(boardsAtom, updatedBoards);
	set(activeBoardIdAtom, boardId);
	myLocalStorage.setItem({
		key: myLocalStorage.keys.MyBoards,
		item: updatedBoards,
		delay: 0,
	});
	myLocalStorage.setItem({
		key: myLocalStorage.keys.ActiveBoardId,
		item: boardId,
		delay: 0,
	});
});

export const createBoard = atom(null, (get, set, boardName: string) => {
	const boards = get(boardsAtom);
	const id = v4();

	const newBoards: Board[] = [
		...boards,
		{ id, name: boardName, lastOpened: new Date().toISOString() },
	];

	set(boardsAtom, newBoards);
	set(activeBoardIdAtom, id);

	myLocalStorage.setItem({
		key: myLocalStorage.keys.MyBoards,
		item: newBoards,
		delay: 0,
	});
	myLocalStorage.setItem({
		key: myLocalStorage.keys.ActiveBoardId,
		item: id,
		delay: 0,
	});
});

// export const duplicateBoard = atom(null, (_, set, referenceId: string, boardName: string) => {
// 	// const nodes = localStorageStore.loadNodes(referenceId) || [];
// 	// const colors = localStorageStore.loadColors(referenceId) || BOARD_DEFAULT_COLORS;
// 	// const drawingPresets =
// 	// 	localStorageStore.loadDrawingPresets(referenceId) || DEFAULT_DRAWING_PRESETS;
// 	// const defaultFigureStyles =
// 	// 	localStorageStore.loadDefaultFigureStyles(referenceId) || DEFAULT_FIGURE_STYLES;
// 	// const defaultLineStyles =
// 	// 	localStorageStore.loadDefaultLineStyles(referenceId) || DEFAULT_LINE_STYLES;
// 	// const defaultTextNodeStyles =
// 	// 	localStorageStore.loadDefaultTextNodeStyles(referenceId) || DEFAULT_TEXT_STYLES;
// 	// const defaultFrameStyles =
// 	// 	localStorageStore.loadDefaultFrameStyles(referenceId) || DEFAULT_FRAME_STYLES;
// 	// const boardId = v4();
// 	// set(localStorageStore.setNodes, { nodes, boardId });
// 	// set(localStorageStore.setColors, { colors, boardId });
// 	// set(localStorageStore.setDrawingPresets, { presets: drawingPresets, boardId });
// 	// set(localStorageStore.setDefaultFigureStyles, { figureStyles: defaultFigureStyles, boardId });
// 	// set(localStorageStore.setDefaultLineStyles, { lineStyles: defaultLineStyles, boardId });
// 	// set(localStorageStore.setDefaultFrameStyles, { frameStyles: defaultFrameStyles, boardId });
// 	// set(localStorageStore.setDefaultTextNodeStyles, { textStyles: defaultTextNodeStyles, boardId });
// 	// set(boardsAtom, prev => {
// 	// 	const newBoards = [
// 	// 		...prev,
// 	// 		{ id: boardId, name: boardName, lastOpened: new Date().toISOString() },
// 	// 	];
// 	// 	localStorageStore.setBoards(newBoards);
// 	// 	return newBoards;
// 	// });
// 	// set(onBoardChange, boardId);
// });

export const deleteBoard = atom(null, (get, set, boardId: string) => {
	const boards = get(boardsAtom);
	const activeboardId = get(activeBoardIdAtom);

	if (boards.length === 1) {
		return;
	}

	const newBoards = boards.filter(board => board.id !== boardId);

	if (activeboardId === boardId) {
		const lastOpenedBoard = [...newBoards].sort((a, b) =>
			b.lastOpened.localeCompare(a.lastOpened)
		)[0];

		set(activeBoardIdAtom, lastOpenedBoard.id);
		myLocalStorage.setItem({
			key: myLocalStorage.keys.ActiveBoardId,
			item: lastOpenedBoard.id,
			delay: 0,
		});
	}

	set(boardsAtom, newBoards);
	myLocalStorage.setItem({
		key: myLocalStorage.keys.MyBoards,
		item: newBoards,
		delay: 0,
	});
});

export const renameBoard = atom(
	null,
	(get, set, { boardId, boardName }: { boardId: string; boardName: string }) => {
		const boards = get(boardsAtom);

		const updatedBoards = boards.map(board => {
			if (board.id === boardId) {
				return { ...board, name: boardName };
			}

			return board;
		});

		set(boardsAtom, updatedBoards);
		myLocalStorage.setItem({
			key: myLocalStorage.keys.MyBoards,
			item: updatedBoards,
			delay: 0,
		});
	}
);
