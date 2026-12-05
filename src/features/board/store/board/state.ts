import { atom } from 'jotai';
import { type BoardToolbarPopoverType } from '../../model/board';
import type { BoardContextMenuContentType, BoardMode, BoardSettings } from '../../model/board';

const DEFAULT_BOARD_SETTINGS: BoardSettings = {
	gridVariant: 'lines',
	snapToObject: true,
	snapToGrid: false,
	snapToPixel: true,
	showMap: true,
} as const;

export const boardModeAtom = atom<BoardMode>('selection');
export const boardSettingsAtom = atom<BoardSettings>(DEFAULT_BOARD_SETTINGS);
export const isInternalCopyLatestAtom = atom<boolean>(false);
export const openedBoardToolbarPopoverAtom = atom<BoardToolbarPopoverType | null>(null);
export const boardContextMenuContetTypeAtom = atom<BoardContextMenuContentType>('board');
