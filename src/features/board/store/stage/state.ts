import { atom } from 'jotai';
import type { Dimensions, Position } from '../../types';

export const MIN_ZOOM = 0.01;
export const MAX_ZOOM = 20;
export const DEFAULT_ZOOM = 1;
export const ZOOM_FACTOR = 1.2;
export const ZOOM_STEPS: number[] = [
	0.01, 0.02, 0.03, 0.05, 0.1, 0.15, 0.2, 0.33, 0.5, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8,
	10, 12, 16, 20,
];
export const DEFAULT_STAGE_POSITION: Position = { x: 0, y: 0 };
const DEFAULT_STAGE_SIZE: Dimensions = { width: 1920, height: 1080 };
const DEFAULT_STAGE_OFFSET: Position = { x: 0, y: 0 };

export const stageSizeAtom = atom<Dimensions>(DEFAULT_STAGE_SIZE);
export const stageOffsetAtom = atom<Position>(DEFAULT_STAGE_OFFSET);
export const stagePositionAtom = atom<Position>(DEFAULT_STAGE_POSITION);
export const isStageDraggingAtom = atom<boolean>(false);
export const isStageDragAnimatingAtom = atom<boolean>(false);
export const isStageWasDraggedAtom = atom<boolean>(false);
export const zoomAtom = atom<number>(DEFAULT_ZOOM);

export const stageRectAtom = atom(get => {
	const size = get(stageSizeAtom);
	const offset = get(stageOffsetAtom);

	return { x: offset.x, y: offset.y, width: size.width, height: size.height };
});

export const visibleStageBoundsAtom = atom(get => {
	const position = get(stagePositionAtom);
	const zoom = get(zoomAtom);
	const size = get(stageSizeAtom);

	const left = -position.x / zoom;
	const top = -position.y / zoom;
	const right = left + size.width / zoom;
	const bottom = top + size.height / zoom;

	return {
		x: left,
		y: top,
		width: right - left,
		height: bottom - top,
	};
});
