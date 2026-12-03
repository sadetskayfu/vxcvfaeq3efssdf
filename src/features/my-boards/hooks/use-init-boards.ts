import { useSetAtom } from 'jotai';
import z from 'zod';
import { useIsoLayoutEffect } from '@/shared/hooks/use-iso-layout-effect';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { BoardsArraySchema, DEFAULT_BOARD } from '../model';
import { myBoardsStore } from '../store';

export function useInitBoards() {
	const setBoards = useSetAtom(myBoardsStore.boardsAtom);
	const setActiveBoardId = useSetAtom(myBoardsStore.activeBoardIdAtom);
	// const setColors = useSetAtom(myBoardsStore.boardColorsAtom);
	// const setNodes = useSetAtom(nodesStore.nodesAtom);
	// const setHistory = useSetAtom(historyStore.historyAtom);
	// const setDefaultFigureStyles = useSetAtom(nodeCustomizationStore.defaultFigureStylesAtom);
	// const setDefaultTextNodeStyles = useSetAtom(nodeCustomizationStore.defaultTextNodeStylesAtom);
	// const setDefaultLineStyles = useSetAtom(nodeCustomizationStore.defaultLineStylesAtom);
	// const setDefaultFrameStyles = useSetAtom(nodeCustomizationStore.defaultFrameStylesAtom);
	// const setDrawingPresets = useSetAtom(drawingStore.drawingPresetsAtom);
	// const setBoardSettings = useSetAtom(boardStore.boardSettingsAtom)

	useIsoLayoutEffect(() => {
		const storedBoards = myLocalStorage.getItem({
			key: myLocalStorage.keys.MyBoards,
			zodSchema: BoardsArraySchema,
		});
		const storedActiveBoardId = myLocalStorage.getItem({
			key: myLocalStorage.keys.ActiveBoardId,
			zodSchema: z.string(),
		});

		let activeBoardId: string = '';

		if (storedBoards && storedBoards.length > 0) {
			const activeBoard = storedBoards.find(board => board.id === storedActiveBoardId);

			if (activeBoard) {
				activeBoardId = activeBoard.id;
			} else {
				activeBoardId = storedBoards[storedBoards.length - 1].id;
			}

			const updatedBoards = storedBoards.map(board => {
				if (board.id === activeBoardId) {
					return { ...board, lastOpened: new Date().toISOString() };
				}

				return board;
			});

			setBoards(updatedBoards);
			setActiveBoardId(activeBoardId);

			myLocalStorage.setItem({
				key: myLocalStorage.keys.MyBoards,
				item: updatedBoards,
				delay: 0,
			});
			myLocalStorage.setItem({
				key: myLocalStorage.keys.ActiveBoardId,
				item: activeBoardId,
				delay: 0,
			});

			// const nodes = localStorageStore.loadNodes(activeBoardId) || [];
			// const colors = localStorageStore.loadColors(activeBoardId);
			// const drawingPresets = localStorageStore.loadDrawingPresets(activeBoardId);
			// const defaultFigureStyles = localStorageStore.loadDefaultFigureStyles(activeBoardId);
			// const defaultLineStyles = localStorageStore.loadDefaultLineStyles(activeBoardId);
			// const defaultTextNodeStyles = localStorageStore.loadDefaultTextNodeStyles(activeBoardId);
			// const defaultFrameStyles = localStorageStore.loadDefaultFrameStyles(activeBoardId);
			// const boardSettings = localStorageStore.loadBoardSettings();

			// setNodes(nodes);
			// setHistory([nodes]);

			// if (colors) {
			// 	setColors(colors);
			// }
			// if (drawingPresets) {
			// 	setDrawingPresets(drawingPresets);
			// }
			// if (defaultFigureStyles) {
			// 	setDefaultFigureStyles(defaultFigureStyles);
			// }
			// if (defaultLineStyles) {
			// 	setDefaultLineStyles(defaultLineStyles);
			// }
			// if (defaultTextNodeStyles) {
			// 	setDefaultTextNodeStyles(defaultTextNodeStyles);
			// }
			// if (defaultFrameStyles) {
			// 	setDefaultFrameStyles(defaultFrameStyles);
			// }
			// if (boardSettings) {
			// 	setBoardSettings(boardSettings);
			// }
		} else {
			setBoards([DEFAULT_BOARD]);
			setActiveBoardId(DEFAULT_BOARD.id);

			myLocalStorage.setItem({
				key: myLocalStorage.keys.MyBoards,
				item: [DEFAULT_BOARD],
				delay: 0,
			});
			myLocalStorage.setItem({
				key: myLocalStorage.keys.ActiveBoardId,
				item: DEFAULT_BOARD.id,
				delay: 0,
			});
		}

		myLocalStorage.removeUnknownKeys()
	}, []);
}
