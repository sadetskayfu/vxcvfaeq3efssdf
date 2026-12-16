import { useSetAtom } from 'jotai';
import z from 'zod';
import { useIsoLayoutEffect } from '@/shared/hooks/use-iso-layout-effect';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { BoardsArraySchema, DEFAULT_BOARD } from '../model';
import { myBoardsStore } from '../store';
import { initBoardAtom } from '@/features/board';

export function useInitBoards() {
	const setBoards = useSetAtom(myBoardsStore.boardsAtom);
	const setActiveBoardId = useSetAtom(myBoardsStore.activeBoardIdAtom);
	const initBoard = useSetAtom(initBoardAtom)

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
			})
			
			initBoard(activeBoardId);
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

		myLocalStorage.removeUnknownKeys();
	}, []);
}
