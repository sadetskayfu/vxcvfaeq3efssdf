import { atom } from 'jotai';
import { v4 } from 'uuid';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { activeBoardIdAtom, boardsAtom } from './state';
import type { Board } from '../model';
import { initBoardAtom, resetBoardAtom } from '@/features/board';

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
	set(initBoardAtom, boardId)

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
	set(resetBoardAtom)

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

export const duplicateBoard = atom(null, (get, set, referenceId: string, boardName: string) => {
	const boards = get(boardsAtom);
	const id = v4()

	const newBoards = [
		...boards,
		{ id, name: boardName, lastOpened: new Date().toISOString() },
	];

	set(initBoardAtom, referenceId, id)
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
		set(initBoardAtom, lastOpenedBoard.id)
		myLocalStorage.setItem({
			key: myLocalStorage.keys.ActiveBoardId,
			item: lastOpenedBoard.id,
			delay: 0,
		});
	}

	set(boardsAtom, newBoards);
	myLocalStorage.removeKeys(boardId)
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
