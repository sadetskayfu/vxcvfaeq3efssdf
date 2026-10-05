import { atom } from 'jotai';
import { activeBoardIdAtom, boardColorsAtom, boardsAtom } from './state';
import { atomFamily } from 'jotai-family';
import type { BoardColorValue } from '../types';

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

export const getColorHexByValue = atomFamily((colorValue: BoardColorValue | null) => atom(get => {
	const colors = get(boardColorsAtom)

	return colorValue ? colors[colorValue].hex : undefined
}))

export const getSortedBoardsByLastOpen = atom(get => {
	const boards = get(boardsAtom);

	return boards.sort((a, b) => b.lastOpened.localeCompare(a.lastOpened));
});
