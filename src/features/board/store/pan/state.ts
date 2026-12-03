import { atom } from 'jotai';
import type { Position } from '../../types';

export const DEFAULT_STAGE_POSITION: Position = { x: 0, y: 0 };

export const stagePositionAtom = atom<Position>(DEFAULT_STAGE_POSITION);
export const isStageDraggingAtom = atom<boolean>(false);
export const isStageDragAnimatingAtom = atom<boolean>(false);
export const isStageWasDraggedAtom = atom<boolean>(false);
