import { atom } from 'jotai';
import { candidateNodeIdsAtom } from './state';

export const clearCandidateNodes = atom(null, (get, set) => {
	const candidateNodeIds = get(candidateNodeIdsAtom);

	if (candidateNodeIds.size > 0) {
		set(candidateNodeIdsAtom, new Set());
	}
});

