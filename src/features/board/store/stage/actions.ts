import { atom } from 'jotai';
import { DEFAULT_STAGE_POSITION, DEFAULT_ZOOM, stagePositionAtom, zoomAtom } from './state';

export const resetZoom = atom(null, (_, set) => {
	set(zoomAtom, DEFAULT_ZOOM);
});
export const resetStagePosition = atom(null, (_, set) => {
	set(stagePositionAtom, DEFAULT_STAGE_POSITION);
});
