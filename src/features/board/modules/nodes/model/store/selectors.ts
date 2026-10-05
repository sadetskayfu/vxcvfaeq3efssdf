import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { backgroundStore } from '../../../background';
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

export const getPixerRatio = atom(get => {
	const zoom = get(backgroundStore.zoomAtom);

	if (zoom >= 15) {
		return 15;
	}

	if (zoom < 15 && zoom >= 10) {
		return 10;
	}

	if (zoom < 10 && zoom >= 5) {
		return 5;
	}

	if (zoom < 5 && zoom >= 2) {
		return 2;
	}

	if (zoom < 2 && zoom >= 1) {
		return 1;
	}

	return 1;
});
