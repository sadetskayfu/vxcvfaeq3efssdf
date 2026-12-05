import { atom } from 'jotai';
import { nodesStore } from '../nodes';
import { candidateNodeIdsAtom } from './state';

export const getCandidateNodes = atom(get => {
	const nodes = get(nodesStore.nodesAtom);
	const candidateNodeIds = get(candidateNodeIdsAtom);

	if (candidateNodeIds.size === 0) {
		return [];
	}

	return nodes.filter(node => candidateNodeIds.has(node.id));
});

