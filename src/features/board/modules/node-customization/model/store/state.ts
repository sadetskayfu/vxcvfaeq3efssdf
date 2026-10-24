import { atom } from 'jotai';
import {
	DEFAULT_FIGURE_STYLES,
	DEFAULT_FRAME_STYLES,
	DEFAULT_LINE_STYLES,
	DEFAULT_TEXT_STYLES,
} from '../types';
import type {
	DrawnLineCustomization,
	FigureCustomization,
	FrameCustomization,
	ImageCustomization,
	LineCustomization,
	TextCustomization,
} from '../types';

export const defaultFigureStylesAtom = atom<FigureCustomization>(DEFAULT_FIGURE_STYLES);
export const defaultLineStylesAtom = atom<LineCustomization>(DEFAULT_LINE_STYLES);
export const defaultTextNodeStylesAtom = atom<TextCustomization>(DEFAULT_TEXT_STYLES);
export const defaultFrameStylesAtom = atom<FrameCustomization>(DEFAULT_FRAME_STYLES);

export const copiedFigureStylesAtom = atom<FigureCustomization | null>(null);
export const copiedLineStylesAtom = atom<LineCustomization | null>(null);
export const copiedDrawnLineStylesAtom = atom<DrawnLineCustomization | null>(null);
export const copiedTextNodeStylesAtom = atom<TextCustomization | null>(null);
export const copiedFrameStylesAtom = atom<FrameCustomization | null>(null);
export const copiedImageStylesAtom = atom<ImageCustomization | null>(null);

export const fontSectionPortalTargetAtom = atom<HTMLDivElement | null>(null);
