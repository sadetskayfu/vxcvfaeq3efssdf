import { atom } from 'jotai';
import { DEFAULT_ZOOM, MAX_ZOOM, MIN_ZOOM } from '../constants';

export const zoomAtom = atom<number>(DEFAULT_ZOOM);

export const isMinZoom = atom(get => {
	const zoom = get(zoomAtom);

	return zoom === MIN_ZOOM;
});

export const isMaxZoom = atom(get => {
	const zoom = get(zoomAtom);

	return zoom === MAX_ZOOM;
});

export const resetZoom = atom(null, (_, set) => {
	set(zoomAtom, DEFAULT_ZOOM);
});
