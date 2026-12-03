import { atom } from 'jotai';

export const MIN_ZOOM = 0.01;
export const MAX_ZOOM = 20;
export const DEFAULT_ZOOM = 1;
export const ZOOM_FACTOR = 1.2;
export const ZOOM_STEPS: number[] = [
	0.01, 0.02, 0.03, 0.05, 0.1, 0.15, 0.2, 0.33, 0.5, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8,
	10, 12, 16, 20,
];

export const zoomAtom = atom<number>(DEFAULT_ZOOM);
