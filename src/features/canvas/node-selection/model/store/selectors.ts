import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { isLineNode } from '@/features/canvas/helpers/is-line-node';
import { isShapeNode } from '@/features/canvas/helpers/is-shape-node';
import { nodesStore } from '@/features/canvas/nodes';
import { candidateNodeIdsAtom, selectedNodeIdsAtom } from './state';

export const selectedNodes = atom(get => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return [];
	}

	return nodes.filter(node => selectedNodeIds.has(node.id));
});

export const selectedShapes = atom(get => {
	const nodes = get(selectedNodes);

	return nodes.filter(node => isShapeNode(node));
});

export const selectedLines = atom(get => {
	const nodes = get(selectedNodes);

	return nodes.filter(node => isLineNode(node) || node.type === 'DrawnLine');
});

export const candidateNodes = atom(get => {
	const nodes = get(nodesStore.nodesAtom);
	const candidateNodeIds = get(candidateNodeIdsAtom);

	if (candidateNodeIds.size === 0) {
		return [];
	}

	return nodes.filter(node => candidateNodeIds.has(node.id));
});

export const hasSelectedLine = atom(get => {
	const lines = get(selectedLines);

	return lines.length > 0;
});

export const hasSelectedShape = atom(get => {
	const shapes = get(selectedShapes);

	return shapes.length > 0;
});

export const getSoloSelectedLine = atom(get => {
	const nodes = get(selectedNodes);

	if (nodes.length === 1 && isLineNode(nodes[0])) {
		return nodes[0];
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
