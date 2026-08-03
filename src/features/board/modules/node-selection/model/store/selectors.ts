import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { candidateNodeIdsAtom, selectedNodeIdsAtom } from './state';
import { isLine, isShape, isDrawnLine, nodesStore } from '../../../nodes';

export const getSelectedNodes = atom(get => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return [];
	}

	return nodes.filter(node => selectedNodeIds.has(node.id));
});

export const getSelectedShapes = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => isShape(node));
});

export const getSelectedLines = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => isLine(node) || isDrawnLine(node));
});

export const getCandidateNodes = atom(get => {
	const nodes = get(nodesStore.nodesAtom);
	const candidateNodeIds = get(candidateNodeIdsAtom);

	if (candidateNodeIds.size === 0) {
		return [];
	}

	return nodes.filter(node => candidateNodeIds.has(node.id));
});

export const hasSelectedLine = atom(get => {
	const lines = get(getSelectedLines);

	return lines.length > 0;
});

export const hasSelectedShape = atom(get => {
	const shapes = get(getSelectedShapes);

	return shapes.length > 0;
});

export const getSoloSelectedLine = atom(get => {
	const nodes = get(getSelectedNodes);

	if (nodes.length === 1) {
		const node = nodes[0]

		if (isLine(node)) {
			return node
		}
	}

	return null;
});

export const isSoloLineSelected = atom(get => {
	return Boolean(get(getSoloSelectedLine));
});

export const isSelected = atomFamily((nodeId: string) =>
	atom(get => {
		const selectedNodeIds = get(selectedNodeIdsAtom);

		return selectedNodeIds.has(nodeId);
	})
);
