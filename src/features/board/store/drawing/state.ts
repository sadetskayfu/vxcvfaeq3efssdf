import { atom } from 'jotai';

export const drawingModeAtom = atom<'pen' | 'eraser' | 'precision-eraser'>('pen');

export const isDrawingAtom = atom<boolean>(false);
export const drawingPointsAtom = atom<number[]>([]);

export const isErasingAtom = atom<boolean>(false);
export const isPrecisionErasingAtom = atom<boolean>(false);
export const eraserSizeAtom = atom<number>(5);
export const eraserTrailPointsAtom = atom<{ x: number; y: number; time: number }[]>([]);
