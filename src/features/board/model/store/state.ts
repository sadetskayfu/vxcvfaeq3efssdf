import { atom } from 'jotai';
import { DEFAULT_BOARD_SETTINGS } from '../types';
import type {
	BoardSettings,
	ContextMenuType,
	DrawingSubMode,
	FigureCreationSubMode,
	FrameCreationSubMode,
	Mode,
	PopoverType,
} from '../types';

export const modeAtom = atom<Mode>('selection');
export const boardSettingsAtom = atom<BoardSettings>(DEFAULT_BOARD_SETTINGS);

export const drawingSubModeAtom = atom<DrawingSubMode>('pen');
export const figureCreationSubModeAtom = atom<FigureCreationSubMode>('rect');
export const frameCreationSubModeAtom = atom<FrameCreationSubMode>('A4 Portrait');

export const openedPopoverAtom = atom<PopoverType | null>(null);
export const openedContextMenuAtom = atom<ContextMenuType | null>(null);
export const isOpenContextMenuAtom = atom<boolean>(false);

export const isInternalCopyLatestAtom = atom<boolean>(false);
