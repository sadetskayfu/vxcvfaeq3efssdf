import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import {
	isDrawnLineNode,
	isFigureNode,
	isFrameNode,
	isImageNode,
	isLineNode,
	isNodeSupportsRounding,
	isNodeSupportsText,
	isTextNode,
	nodesStore,
} from '../../../nodes';
import { candidateNodeIdsAtom, selectedNodeIdsAtom } from './state';
import type { Rect } from '@/features/board/types';

export const getSelectedNodes = atom(get => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return [];
	}

	return nodes.filter(node => selectedNodeIds.has(node.id));
});

export const getSelectedNodeRects = atom(get => {
	const selectedNodeIds = get(selectedNodeIdsAtom);
	const nodeRects = get(nodesStore.nodeRectsAtom);

	const selectedNodeRects: Rect[] = [];

	selectedNodeIds.forEach(nodeId => {
		const rect = nodeRects[nodeId];

		if (rect) {
			selectedNodeRects.push(rect);
		}
	});

	return selectedNodeRects;
});

export const getSelectedFigures = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => isFigureNode(node));
});

export const getSelectedTextNodes = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => isTextNode(node));
});

export const getSelectedLines = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => isLineNode(node));
});

export const getSelectedDrawnLines = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => isDrawnLineNode(node));
});

export const getSelectedFrames = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => isFrameNode(node));
});

export const getSelectedImages = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => isImageNode(node));
});

export const getSelectedImagesIds = atom(get => {
	const images = get(getSelectedImages);

	return images.map(image => image.id);
});

export const getSelectedFiguresIds = atom(get => {
	const figures = get(getSelectedFigures);

	return figures.map(figure => figure.id);
});

export const getSelectedLinesIds = atom(get => {
	const lines = get(getSelectedLines);

	return lines.map(line => line.id);
});

export const getSelectedDrawnLinesIds = atom(get => {
	const drawnLines = get(getSelectedDrawnLines);

	return drawnLines.map(line => line.id);
});

export const getSelectedTextNodesIds = atom(get => {
	const textNodes = get(getSelectedTextNodes);

	return textNodes.map(textNode => textNode.id);
});

export const getSelectedFramesIds = atom(get => {
	const frames = get(getSelectedFrames);

	return frames.map(frame => frame.id);
});

export const hasDiffSelectedNodes = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	if (selectedNodes.length < 2) {
		return false;
	}

	const firstNode = selectedNodes[0];

	return !selectedNodes.every(node => {
		return node.type === firstNode.type;
	});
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
	return get(getSelectedLinesIds).length > 0;
});

export const hasSelectedDrawnLine = atom(get => {
	return get(getSelectedDrawnLinesIds).length > 0;
});

export const hasSelectedFigure = atom(get => {
	return get(getSelectedFiguresIds).length > 0;
});

export const hasSelectedTextNode = atom(get => {
	return get(getSelectedTextNodesIds).length > 0;
});

export const hasSelectedFrame = atom(get => {
	return get(getSelectedFramesIds).length > 0;
});

export const hasSelectedImage = atom(get => {
	return get(getSelectedImagesIds).length > 0;
});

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

export const hasFigureSupportsRounding = atom(get => {
	const figures = get(getSelectedFigures);
	const figure = figures.find(figure => isNodeSupportsRounding(figure));

	return Boolean(figure);
});

export const hasNodeSupportsText = atom(get => {
	const nodes = get(getSelectedNodes);

	return Boolean(nodes.find(node => isNodeSupportsText(node)));
});
