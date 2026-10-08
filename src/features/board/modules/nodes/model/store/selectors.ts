import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { copiedNodesAtom, nodesAtom } from './state';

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

	return nodes.filter(node => node.type === 'DrawnLine');
});

export const getFrameNodes = atom(get => {
	const nodes = get(nodesAtom);

	return nodes.filter(node => node.type === 'Frame');
})

export const hasCopiedNodes = atom(get => {
	const copiedNodes = get(copiedNodesAtom);

	if (copiedNodes.length > 0) {
		return true;
	}
	return false;
});

