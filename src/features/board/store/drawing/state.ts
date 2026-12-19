import { atom } from 'jotai';

export type DrawingTool = 'pen' | 'eraser';

/** Какой инструмент работает в режиме доски `drawing`. */
export const drawingToolAtom = atom<DrawingTool>('pen');

/**
 * Режим ластика: `false` — стирает любые узлы (фреймы и секции — только если след задел их рамку),
 * `true` — только нарисованные от руки (`drawnLine`).
 */
export const eraseOnlyDrawnAtom = atom<boolean>(false);

/** Идёт штрих ручкой. */
export const isDrawingAtom = atom<boolean>(false);
/** Идёт жест ластика. */
export const isErasingAtom = atom<boolean>(false);
