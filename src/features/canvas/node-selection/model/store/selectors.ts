import { atom } from 'jotai';
import { candidateNodeIdsAtom, selectedNodeIdsAtom } from './state';
import { nodesStore } from '@/features/canvas/nodes';

// export const hasSelectedNodes = atom(get => {
// 	const selectedNodeIds = get(selectedNodeIdsAtom);

// 	return selectedNodeIds.size > 0;
// });

// export const isOnlyOneSelected = atomFamily((nodeId: string) =>
// 	atom(get => {
// 		const selectedNodeIds = get(selectedNodeIdsAtom);

// 		return selectedNodeIds.size === 1 && selectedNodeIds.has(nodeId);
// 	})
// );

export const selectedNodes = atom(get => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return []
	}

	return nodes.filter(node => selectedNodeIds.has(node.id));
});

export const candidateNodes = atom(get => {
	const nodes = get(nodesStore.nodesAtom);
	const candidateNodeIds = get(candidateNodeIdsAtom);

	if (candidateNodeIds.size === 0) {
		return []
	}

	return nodes.filter(node => candidateNodeIds.has(node.id));
});
