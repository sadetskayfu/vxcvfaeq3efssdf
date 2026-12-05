import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { boardSettingsAtom, openedBoardToolbarPopoverAtom } from './state';
import type { BoardToolbarPopoverType } from '../../model/board';

export const isBoardToolbarPopoverOpen = atomFamily((popoverType: BoardToolbarPopoverType) =>
	atom(get => {
		return get(openedBoardToolbarPopoverAtom) === popoverType;
	})
);

export const getGridVariant = atom(get => {
	return get(boardSettingsAtom).gridVariant;
});
