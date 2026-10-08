import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { isLineNode, isNodeSupportsRounding, isNodeSupportsText, isShapeNode, nodesStore } from '../../../nodes';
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

	return selectedNodes.filter(node => node.type === 'Text');
})

export const getSelectedLines = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => isLineNode(node));
});

export const getSelectedDrawnLines = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => node.type === 'DrawnLine');
});

export const getSelectedFrames = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	return selectedNodes.filter(node => node.type === 'Frame');
});

export const getSelectedShapesIds = atom(get => {
	const shapes = get(getSelectedShapes)

	return shapes.map(shape => shape.id)
})

export const getSelectedLinesIds = atom(get => {
	const lines = get(getSelectedLines)

	return lines.map(line => line.id)
})

export const getSelectedDrawnLinesIds = atom(get => {
	const drawnLines = get(getSelectedDrawnLines)

	return drawnLines.map(line => line.id)
})

export const getSelectedTextNodesIds = atom(get => {
	const textNodes = get(getSelectedTextNodes)

	return textNodes.map(textNode => textNode.id)
})

export const getSelectedFramesIds = atom(get => {
	const frames = get(getSelectedFrames)

	return frames.map(frame => frame.id)
})

export const hasDiffSelectedNodes = atom(get => {
	const selectedNodes = get(getSelectedNodes)

	if (selectedNodes.length < 2) {
		return false
	}

	const firstNode = selectedNodes[0]

	return !selectedNodes.every(node => {
		if (isShapeNode(node) && isShapeNode(firstNode)) {
			return true
		}

		if (isLineNode(node) && isLineNode(firstNode)) {
			return true
		}

		return node.type === firstNode.type
	})
})

export const getCandidateNodes = atom(get => {
	const nodes = get(nodesStore.nodesAtom);
	const candidateNodeIds = get(candidateNodeIdsAtom);

	if (candidateNodeIds.size === 0) {
		return [];
	}

	return nodes.filter(node => candidateNodeIds.has(node.id));
});

export const hasSelectedLine = atom(get => {
	return get(getSelectedLinesIds).length > 0
});

export const hasSelectedDrawnLine = atom(get => {
	return get(getSelectedDrawnLinesIds).length > 0
});

export const hasSelectedShape = atom(get => {
	return get(getSelectedShapesIds).length > 0
});

export const hasSelectedTextNode = atom(get => {
	return get(getSelectedTextNodesIds).length > 0
})

export const hasSelectedFrame = atom(get => {
	return get(getSelectedFramesIds).length > 0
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
