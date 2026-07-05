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

	return nodes.filter(node => selectedNodeIds.has(node.id));
});

export const selectedDomNodes = atom(get => {
	const nodes = get(nodeManagerStore.domNodesAtom);
	const selectedNodeIds = get(selectedNodeIdsAtom);

	const selectedNodes: HTMLElement[] = [];

	Object.keys(nodes).forEach(nodeId => {
		if (selectedNodeIds.has(nodeId)) {
			selectedNodes.push(nodes[nodeId]);
		}
	});

	return selectedNodes;
});

export const candidateDomNodes = atom(get => {
	const nodes = get(nodeManagerStore.domNodesAtom);
	const candidateNodeIds = get(candidateNodeIdsAtom);

	const candidateNodes: HTMLElement[] = [];

	Object.keys(nodes).forEach(nodeId => {
		if (candidateNodeIds.has(nodeId)) {
			candidateNodes.push(nodes[nodeId]);
		}
	});

	return candidateNodes;
});

export const unselectedDomNodes = atom(get => {
	const nodes = get(nodeManagerStore.domNodesAtom);
	const selectedNodeIds = get(selectedNodeIdsAtom);

	const unselectedNodes: HTMLElement[] = [];

	Object.keys(nodes).forEach(nodeId => {
		if (!selectedNodeIds.has(nodeId)) {
			unselectedNodes.push(nodes[nodeId]);
		}
	});

	return unselectedNodes;
});
