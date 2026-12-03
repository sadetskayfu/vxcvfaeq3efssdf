import { atom } from 'jotai';
import { DEFAULT_STAGE_POSITION, stagePositionAtom } from './state';

export const resetStagePosition = atom(null, (_, set) => {
	set(stagePositionAtom, DEFAULT_STAGE_POSITION);
});
