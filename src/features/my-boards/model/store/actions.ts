import { atom } from 'jotai';
import { v4 } from 'uuid';
import {
	boardStore,
	DEFAULT_DRAWING_PRESETS,
	DEFAULT_LINE_STYLES,
	DEFAULT_SHAPE_STYLES,
	drawingStore,
	historyStore,
	nodeCustomizationStore,
	nodeSelectionStore,
	nodesStore,
	panStore,
	zoomStore,
} from '@/features/board';
import { localStorageStore } from '@/features/local-storage';
import { BOARD_DEFAULT_COLORS } from '../types';
import { activeBoardIdAtom, boardColorsAtom, boardsAtom } from './state';
import type { Board, BoardColorValue } from '../types';

const onBoardChange = atom(null, (_, set, boardId: string) => {
	historyStore.clearDebounceTimer();
	localStorageStore.clearDebounceTimers();
	localStorageStore.setActiveBoardId(boardId);

	const nodes = localStorageStore.loadNodes(boardId) || [];
	const colors = localStorageStore.loadColors(boardId) || BOARD_DEFAULT_COLORS;
	const drawingPresets = localStorageStore.loadDrawingPresets(boardId) || DEFAULT_DRAWING_PRESETS;
	const defaultShapeStyles =
		localStorageStore.loadDefaultShapeStyles(boardId) || DEFAULT_SHAPE_STYLES;
	const defaultLineStyles = localStorageStore.loadDefaultLineStyles(boardId) || DEFAULT_LINE_STYLES;

	set(boardStore.modeAtom, 'selection');
	set(zoomStore.resetZoom);
	set(panStore.resetStagePosition);
	set(nodeSelectionStore.clearSelectedNodes);
	set(historyStore.historyAtom, [nodes]);
	set(historyStore.historyIndexAtom, 0);
	set(nodesStore.nodesAtom, nodes);
	set(nodeCustomizationStore.defaultShapeStylesAtom, defaultShapeStyles);
	set(nodeCustomizationStore.defaultLineStylesAtom, defaultLineStyles);
	set(drawingStore.drawingPresetsAtom, drawingPresets);
	set(activeBoardIdAtom, boardId);
	set(boardColorsAtom, colors);
});

export const selectBoard = atom(null, (get, set, boardId: string) => {
	const activeboardId = get(activeBoardIdAtom);

	if (activeboardId && activeboardId === boardId) {
		return;
	}

	set(onBoardChange, boardId);
	set(boardsAtom, prev => {
		const updatedBoards = prev.map(board => {
			if (board.id === boardId) {
				const newBoard: Board = { ...board, lastOpened: new Date().toISOString() };

				return newBoard;
			}

			return board;
		});

		localStorageStore.setBoards(updatedBoards);

		return updatedBoards;
	});
});

export const createBoard = atom(null, (_, set, boardName: string) => {
	const id = v4();

	set(onBoardChange, id);
	set(boardsAtom, prev => {
		const newBoards = [...prev, { id, name: boardName, lastOpened: new Date().toISOString() }];

		localStorageStore.setBoards(newBoards);

		return newBoards;
	});
});

export const duplicateBoard = atom(null, (_, set, referenceId: string, boardName: string) => {
	const nodes = localStorageStore.loadNodes(referenceId) || [];
	const colors = localStorageStore.loadColors(referenceId) || BOARD_DEFAULT_COLORS;
	const drawingPresets =
		localStorageStore.loadDrawingPresets(referenceId) || DEFAULT_DRAWING_PRESETS;
	const defaultShapeStyles =
		localStorageStore.loadDefaultShapeStyles(referenceId) || DEFAULT_SHAPE_STYLES;
	const defaultLineStyles =
		localStorageStore.loadDefaultLineStyles(referenceId) || DEFAULT_LINE_STYLES;

	const boardId = v4();

	set(localStorageStore.setNodes, { nodes, boardId });
	set(localStorageStore.setColors, { colors, boardId });
	set(localStorageStore.setDrawingPresets, { presets: drawingPresets, boardId });
	set(localStorageStore.setDefaultShapeStyles, { shapeStyles: defaultShapeStyles, boardId });
	set(localStorageStore.setDefaultLineStyles, { lineStyles: defaultLineStyles, boardId });

	set(boardsAtom, prev => {
		const newBoards = [
			...prev,
			{ id: boardId, name: boardName, lastOpened: new Date().toISOString() },
		];

		localStorageStore.setBoards(newBoards);

		return newBoards;
	});

	set(onBoardChange, boardId);
});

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

		set(onBoardChange, lastOpenedBoard.id);
	}

	set(boardsAtom, newBoards);

	localStorageStore.setBoards(newBoards);
	localStorageStore.removeBoardDependencies(boardId);
});

export const renameBoard = atom(
	null,
	(_, set, { boardId, boardName }: { boardId: string; boardName: string }) => {
		set(boardsAtom, prev => {
			const updatedBoards = prev.map(board => {
				if (board.id === boardId) {
					return { ...board, name: boardName };
				}

				return board;
			});

			localStorageStore.setBoards(updatedBoards);

			return updatedBoards;
		});
	}
);

export const setColor = atom(
	null,
	(_, set, { value, hex }: { value: BoardColorValue; hex: string }) => {
		set(boardColorsAtom, prev => {
			const newColors = { ...prev };

			newColors[value] = { value, hex };

			set(localStorageStore.setColors, { colors: newColors, delay: 1000 });

			return newColors;
		});
	}
);
