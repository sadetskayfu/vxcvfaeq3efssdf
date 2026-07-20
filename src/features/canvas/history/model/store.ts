import { atom } from 'jotai';
import { nodeSelectionStore } from '../../node-selection';
import { nodesStore } from '../../nodes';
import type { Node } from '../../nodes';

export const historyAtom = atom<Node[][]>([]);
export const historyIndexAtom = atom<number>(0);

export const hasRedo = atom(get => {
	const historyIndex = get(historyIndexAtom);
	const history = get(historyAtom);

	if (historyIndex >= history.length - 1) {
		return false;
	}

	return true;
});

export const hasUndo = atom(get => {
	const historyIndex = get(historyIndexAtom);

	if (historyIndex <= 0) {
		return false;
	}

	return true;
});

export const clearHistory = atom(null, (_, set) => {
	set(historyAtom, []);
	set(historyIndexAtom, 0);
});

export const undo = atom(null, (get, set) => {
	const history = get(historyAtom);
	const historyIndex = get(historyIndexAtom);

	if (!get(hasUndo)) {
		return;
	}

	set(historyIndexAtom, historyIndex - 1);
	set(nodesStore.updateNodes, history[historyIndex - 1], false);
	set(nodeSelectionStore.clearSelectedNodes);
});

export const redo = atom(null, (get, set) => {
	const history = get(historyAtom);
	const historyIndex = get(historyIndexAtom);

	if (!get(hasRedo)) {
		return;
	}

	set(historyIndexAtom, historyIndex + 1);
	set(nodesStore.updateNodes, history[historyIndex + 1], false);
	set(nodeSelectionStore.clearSelectedNodes);
});
