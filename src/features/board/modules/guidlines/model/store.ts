import { atom } from 'jotai';
import type { DistanceLine, Guideline } from './types';

export const guidelinesAtom = atom<Guideline[]>([]);
export const distanceLinesAtom = atom<DistanceLine[]>([]);

export const clearGuidelines = atom(null, (_, set) => {
	set(guidelinesAtom, []);
	set(distanceLinesAtom, []);
});
