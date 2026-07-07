import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { nodeManagerStore } from '../../node-manager/store';
import { candidateNodeIdsAtom, selectedNodeIdsAtom } from './state';

export const hasSelectedNodes = atom(get => {
	const selectedNodeIds = get(selectedNodeIdsAtom);

	return selectedNodeIds.size > 0;
});

export const isOnlyOneSelected = atomFamily((nodeId: string) =>
	atom(get => {
		const selectedNodeIds = get(selectedNodeIdsAtom);

		return selectedNodeIds.size === 1 && selectedNodeIds.has(nodeId);
	})
);

export const selectedNodes = atom(get => {
	const nodes = get(nodeManagerStore.nodesAtom);
	const selectedNodeIds = get(selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return []
	}

	return nodes.filter(node => selectedNodeIds.has(node.id));
});

export const candidateNodes = atom(get => {
	const nodes = get(nodeManagerStore.nodesAtom);
	const candidateNodeIds = get(candidateNodeIdsAtom);

	if (candidateNodeIds.size === 0) {
		return []
	}

	return nodes.filter(node => candidateNodeIds.has(node.id));
});
