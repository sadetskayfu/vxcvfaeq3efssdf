import { atom } from 'jotai';
import { DEFAULT_ZOOM, MAX_ZOOM, MIN_ZOOM } from '../constants';
import type { Position } from '@/features/board/types';

export const backgroundPositionAtom = atom<Position>({ x: 0, y: 0 });
export const zoomAtom = atom<number>(DEFAULT_ZOOM);
export const isBackgroundDraggingAtom = atom<boolean>(false);
export const isBackgroundDragAnimatingAtom = atom<boolean>(false);
export const hasBackgroundDraggedAtom = atom<boolean>(false);

export const isMinZoom = atom(get => {
	const zoom = get(zoomAtom);

	return zoom === MIN_ZOOM;
});

export const isMaxZoom = atom(get => {
	const zoom = get(zoomAtom);

	return zoom === MAX_ZOOM;
});

export const resetBackground = atom(null, (_, set) => {
	set(zoomAtom, DEFAULT_ZOOM);
	set(backgroundPositionAtom, { x: 0, y: 0 });
});
