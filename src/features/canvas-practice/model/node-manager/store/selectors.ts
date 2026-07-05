import { atom } from 'jotai';
import { copiedNodesAtom } from './state';

export const hasCopiedNodes = atom(get => {
	const copiedNodes = get(copiedNodesAtom);

	if (copiedNodes.length > 0) {
		return true;
	}
	return false;
});
