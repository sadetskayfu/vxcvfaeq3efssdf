import { atom } from 'jotai';
import { activeBoardIdAtom, boardColorsAtom, boardsAtom } from './state';

export const getActiveBoard = atom(get => {
	const boards = get(boardsAtom);
	const activeBoardId = get(activeBoardIdAtom);

	return boards.find(board => board.id === activeBoardId);
});

export const getActiveBoardName = atom(get => {
	const activeBoard = get(getActiveBoard);

	return activeBoard?.name;
});

export const getBoardColorsArray = atom(get => {
	const colors = get(boardColorsAtom);

	return Object.values(colors);
});

export const getSortedBoardsByLastOpen = atom(get => {
	const boards = get(boardsAtom);

	return boards.sort((a, b) => b.lastOpened.localeCompare(a.lastOpened));
});
