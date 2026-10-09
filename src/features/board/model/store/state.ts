import { atom } from 'jotai';
import { DEFAULT_BOARD_SETTINGS } from '../types';
import type {
	BoardSettings,
	ContextMenuType,
	DrawingMode,
	FrameCreationMode,
	LineMode,
	Mode,
	PopoverType,
	ShapeMode,
} from '../types';

export const modeAtom = atom<Mode>('selection');
export const boardSettingsAtom = atom<BoardSettings>(DEFAULT_BOARD_SETTINGS);

export const lastSelectedDrawingMode = atom<DrawingMode>('pen');
export const lastSelectedShapeMode = atom<ShapeMode>('rectangle');
export const lastSelectedLineMode = atom<LineMode>('line');
export const lastSelectedFrameModeAtom = atom<FrameCreationMode>('A4 Portrait');

export const openedPopoverAtom = atom<PopoverType | null>(null);
export const openedContextMenuAtom = atom<ContextMenuType | null>(null);
export const isOpenContextMenuAtom = atom<boolean>(false);

export const isInternalCopyLatestAtom = atom<boolean>(false);

