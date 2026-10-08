import { atom } from 'jotai';
import { DEFAULT_FRAME_STYLES, DEFAULT_LINE_STYLES, DEFAULT_SHAPE_STYLES, DEFAULT_TEXT_NODE_STYLES } from '../types';
import type {
	CornerRadiusValue,
	FrameStyles,
	LineStyles,
	ShapeStyles,
	TextNodeStyles,
} from '../types';

export const editableNodeIdAtom = atom<string | null>(null);
export const defaultShapeStylesAtom = atom<ShapeStyles>(DEFAULT_SHAPE_STYLES);
export const defaultLineStylesAtom = atom<LineStyles>(DEFAULT_LINE_STYLES);
export const defaultTextNodeStylesAtom = atom<TextNodeStyles>(DEFAULT_TEXT_NODE_STYLES);
export const defaultFrameStylesAtom = atom<FrameStyles>(DEFAULT_FRAME_STYLES)
export const copiedShapesStylesAtom = atom<
	(Omit<ShapeStyles, 'cornerRadius'> & { cornerRadius: CornerRadiusValue | undefined }) | null
>(null);
export const copiedLineStylesAtom = atom<LineStyles | null>(null);
export const copiedTextNodeStylesAtom = atom<TextNodeStyles | null>(null);
export const copiedFrameStylesAtom = atom<FrameStyles | null>(null)
export const fontSectionPortalTargetAtom = atom<HTMLDivElement | null>(null)
