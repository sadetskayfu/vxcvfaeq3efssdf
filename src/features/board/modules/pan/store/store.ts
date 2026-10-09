import { atom } from 'jotai';
import type { Position } from '@/features/board/types';

export const stagePositionAtom = atom<Position>({ x: 0, y: 0 });
export const isStageDraggingAtom = atom<boolean>(false);
export const isStageDragAnimatingAtom = atom<boolean>(false);
export const hasStageDraggedAtom = atom<boolean>(false);

export const resetStagePosition = atom(null, (_, set) => {
	set(stagePositionAtom, { x: 0, y: 0 });
});
