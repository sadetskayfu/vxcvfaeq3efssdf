import { atom } from 'jotai';
import type { FramePresetKey } from '../../model/frame-presets';
import type { FigureType, NodeCounter } from '../../model/nodes';
import type { Rect2 } from '../../types';

export const DEFAULT_NODE_COUNTER: NodeCounter = {
	figure: 1,
	frame: 1,
	section: 1,
	line: 1,
	image: 1,
	text: 1,
	connectionLine: 1,
	drawnLine: 1,
};

export const nodeCounterAtom = atom<NodeCounter>(DEFAULT_NODE_COUNTER);
export const creationRectAtom = atom<Rect2 | null>(null);
export const isFigureCreatingFromRectAtom = atom<boolean>(false);
export const isLineCreatingFromRectAtom = atom<boolean>(false);
export const isTextCreatingFromRectAtom = atom<boolean>(false);

export const draggableFigureTypeAtom = atom<FigureType | null>(null);

export const creationFigureTypeAtom = atom<FigureType>('rect');
export const creationFramePresetKeyAtom = atom<FramePresetKey>('print_a4_portrait');
