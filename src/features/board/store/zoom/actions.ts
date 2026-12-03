import { atom } from 'jotai';
import { DEFAULT_ZOOM, zoomAtom } from './state';

export const resetZoom = atom(null, (_, set) => {
	set(zoomAtom, DEFAULT_ZOOM);
});
