import { atom } from 'jotai';
import { DEFAULT_LINE_STYLES, DEFAULT_SHAPE_STYLES } from '../types';
import type { CornerRadiusValue, LineStyles, ShapeStyles } from '../types';

export const defaultShapeStylesAtom = atom<ShapeStyles>(DEFAULT_SHAPE_STYLES);
export const defaultLineStylesAtom = atom<LineStyles>(DEFAULT_LINE_STYLES);
export const copiedShapesStylesAtom = atom<
	(Omit<ShapeStyles, 'cornerRadius'> & { cornerRadius: CornerRadiusValue | undefined }) | null
>(null);
export const copiedLineStylesAtom = atom<LineStyles | null>(null);
