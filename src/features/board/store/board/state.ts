import { atom } from 'jotai';
import { type BoardToolbarPopoverType } from '../../model/board';
import type { BoardMode, BoardSettings } from '../../model/board';

const DEFAULT_BOARD_SETTINGS: BoardSettings = {
	gridVariant: 'lines',
	snapToObject: true,
	snapToGrid: true,
	showGuidelines: true,
	showMap: true,
} as const;

export const boardModeAtom = atom<BoardMode>('selection');
export const boardSettingsAtom = atom<BoardSettings>(DEFAULT_BOARD_SETTINGS);
export const isInternalCopyLatestAtom = atom<boolean>(false);
export const openedBoardToolbarPopover = atom<BoardToolbarPopoverType | null>(null);
