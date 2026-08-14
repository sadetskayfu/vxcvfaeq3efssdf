import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { isDrawnLineNode, isLineNode, isNodeSupportsRounding, isNodeSupportsText, isShapeNode, isTextNode, nodesStore } from '../../../nodes';
import { candidateNodeIdsAtom, selectedNodeIdsAtom } from './state';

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

	return selectedNodes.filter(node => isShapeNode(node));
});

export const getSelectedTextNodes = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => isTextNode(node));
})

export const getSelectedLines = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => isLineNode(node) || isDrawnLineNode(node));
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

export const hasSelectedTextNode = atom(get => {
	const textNodes = get(getSelectedTextNodes)

	return textNodes.length > 0
})

export const getSoloSelectedLine = atom(get => {
	const nodes = get(getSelectedNodes);

	if (nodes.length === 1) {
		const node = nodes[0];

		if (isLineNode(node)) {
			return node;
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

export const hasShapeSupportsRounding = atom(get => {
	const shapes = get(getSelectedShapes);
	const shape = shapes.find(shape => isNodeSupportsRounding(shape));

	return Boolean(shape);
});

export const hasNodeSupportsText = atom(get => {
	const nodes = get(getSelectedNodes);

	return Boolean(nodes.find(node => isNodeSupportsText(node)));
});
