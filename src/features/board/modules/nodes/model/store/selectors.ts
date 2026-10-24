import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { editableNodeIdAtom, nodesAtom } from './state';

export const getNodeById = atomFamily((id: string | null) =>
	atom(get => {
		if (!id) {
			return null;
		}

		const nodes = get(nodesAtom);

		return nodes.filter(node => node.id === id)[0];
	})
);

export const getDrawnLineNodes = atom(get => {
	const nodes = get(nodesAtom);

	return nodes.filter(node => node.type === 'drawnLine');
});

export const isNodeEditing = atomFamily((nodeId: string) =>
	atom(get => {
		const editableNodeId = get(editableNodeIdAtom);

		return editableNodeId === nodeId;
	})
);

export const hasEditableNode = atom(get => {
	return Boolean(get(editableNodeIdAtom));
});



