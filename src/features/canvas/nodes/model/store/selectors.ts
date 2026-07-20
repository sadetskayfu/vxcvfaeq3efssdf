import { atom } from 'jotai';
import { copiedNodesAtom, nodesAtom} from './state';
import { atomFamily } from 'jotai-family';

export const nodeById = atomFamily((id: string) => atom(get => {
	const nodes = get(nodesAtom)

	return nodes.filter((node) => node.id === id)
}))

export const hasCopiedNodes = atom(get => {
	const copiedNodes = get(copiedNodesAtom);

	if (copiedNodes.length > 0) {
		return true;
	}
	return false;
});
