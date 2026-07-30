import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { copiedNodesAtom, nodesAtom } from './state';

export const nodeById = atomFamily((id: string) =>
	atom(get => {
		const nodes = get(nodesAtom);

		return nodes.filter(node => node.id === id)[0];
	})
);

export const drawnLineNodes = atom(get => {
	const nodes = get(nodesAtom);

	return nodes.filter(node => node.type === 'DrawnLine');
});

export const hasCopiedNodes = atom(get => {
	const copiedNodes = get(copiedNodesAtom);

	if (copiedNodes.length > 0) {
		return true;
	}
	return false;
});


