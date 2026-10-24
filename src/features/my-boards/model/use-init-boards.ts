import { useSetAtom } from 'jotai';
import { v4 } from 'uuid';
import { boardStore, drawingStore, historyStore, nodeCustomizationStore, nodesStore } from '@/features/board';
import { localStorageStore } from '@/features/local-storage';
import { useIsoLayoutEffect } from '@/shared/hooks/use-iso-layout-effect';
import { myBoardsStore } from './store';
import { BOARD_DEFAULT_NAME, type Board } from './types';

export function useInitBoards() {
	const setBoards = useSetAtom(myBoardsStore.boardsAtom);
	const setActiveBoardId = useSetAtom(myBoardsStore.activeBoardIdAtom);
	const setColors = useSetAtom(myBoardsStore.boardColorsAtom);
	const setNodes = useSetAtom(nodesStore.nodesAtom);
	const setHistory = useSetAtom(historyStore.historyAtom);
	const setDefaultFigureStyles = useSetAtom(nodeCustomizationStore.defaultFigureStylesAtom);
	const setDefaultTextNodeStyles = useSetAtom(nodeCustomizationStore.defaultTextNodeStylesAtom);
	const setDefaultLineStyles = useSetAtom(nodeCustomizationStore.defaultLineStylesAtom);
	const setDefaultFrameStyles = useSetAtom(nodeCustomizationStore.defaultFrameStylesAtom);
	const setDrawingPresets = useSetAtom(drawingStore.drawingPresetsAtom);
	const setBoardSettings = useSetAtom(boardStore.boardSettingsAtom)

	useIsoLayoutEffect(() => {
		const storedBoards = localStorageStore.loadBoards();
		const storedActiveBoardId = localStorageStore.loadActiveBoardId();

		let activeBoardId: string = '';

		if (storedBoards && storedBoards.length > 0) {
			if (storedActiveBoardId) {
				activeBoardId = storedActiveBoardId;
			} else {
				activeBoardId = storedBoards[storedBoards.length - 1].id;
				localStorageStore.setActiveBoardId(activeBoardId);
			}

			const nodes = localStorageStore.loadNodes(activeBoardId) || [];
			const colors = localStorageStore.loadColors(activeBoardId);
			const drawingPresets = localStorageStore.loadDrawingPresets(activeBoardId);
			const defaultFigureStyles = localStorageStore.loadDefaultFigureStyles(activeBoardId);
			const defaultLineStyles = localStorageStore.loadDefaultLineStyles(activeBoardId);
			const defaultTextNodeStyles = localStorageStore.loadDefaultTextNodeStyles(activeBoardId);
			const defaultFrameStyles = localStorageStore.loadDefaultFrameStyles(activeBoardId);
			const boardSettings = localStorageStore.loadBoardSettings()

			const updatedBoards = storedBoards.map(board => {
				if (board.id === activeBoardId) {
					return { ...board, lastOpened: new Date().toISOString() };
				}

				return board;
			});

			setBoards(updatedBoards);
			setNodes(nodes);
			setHistory([nodes]);
			setActiveBoardId(activeBoardId);

			if (colors) {
				setColors(colors);
			}
			if (drawingPresets) {
				setDrawingPresets(drawingPresets);
			}
			if (defaultFigureStyles) {
				setDefaultFigureStyles(defaultFigureStyles);
			}
			if (defaultLineStyles) {
				setDefaultLineStyles(defaultLineStyles);
			}
			if (defaultTextNodeStyles) {
				setDefaultTextNodeStyles(defaultTextNodeStyles);
			}
			if (defaultFrameStyles) {
				setDefaultFrameStyles(defaultFrameStyles)
			}
			if (boardSettings) {
				setBoardSettings(boardSettings)
			}

			localStorageStore.setBoards(updatedBoards);
		} else {
			const defaultBoard: Board = {
				id: v4(),
				name: BOARD_DEFAULT_NAME,
				lastOpened: new Date().toISOString()
			}

			setBoards([defaultBoard]);
			setActiveBoardId(defaultBoard.id);

			localStorageStore.setActiveBoardId(defaultBoard.id);
			localStorageStore.setBoards([defaultBoard]);
		}
	}, []);
}
