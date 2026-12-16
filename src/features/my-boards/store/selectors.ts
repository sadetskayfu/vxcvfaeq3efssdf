import { atom } from 'jotai';
import { activeBoardIdAtom, boardsAtom } from './state';

export const getActiveBoard = atom(get => {
	const boards = get(boardsAtom);
	const activeBoardId = get(activeBoardIdAtom);

	return boards.find(board => board.id === activeBoardId);
});

export const getActiveBoardName = atom(get => {
	const activeBoard = get(getActiveBoard);

	if (activeBoard) {
		return activeBoard.name;
	}

	return '';
});

export const getSortedBoardsByLastOpen = atom(get => {
	const boards = get(boardsAtom);

	return boards.sort((a, b) => b.lastOpened.localeCompare(a.lastOpened));
});
