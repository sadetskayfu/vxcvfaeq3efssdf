import { atom } from 'jotai';
import { nodeSelectionStore } from '../../node-selection';
import { nodesStore } from '../../nodes';
import type { Node } from '../../nodes';
import { isEqual } from 'lodash';

let debounceTimer: ReturnType<typeof setTimeout> | null = null;

export const clearDebounceTimer = () => {
	if (debounceTimer) {
		clearTimeout(debounceTimer);
		debounceTimer = null;
	}
};

export const historyAtom = atom<Node[][]>([[]]);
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
	clearDebounceTimer();
});

export const undo = atom(null, (get, set) => {
	const history = get(historyAtom);
	const historyIndex = get(historyIndexAtom);

	if (!get(hasUndo)) {
		return;
	}

	set(historyIndexAtom, historyIndex - 1);
	set(nodesStore.updateNodes, { nodes: history[historyIndex - 1], historyPush: false });
	set(nodeSelectionStore.clearSelectedNodes);
	clearDebounceTimer();
});

export const redo = atom(null, (get, set) => {
	const history = get(historyAtom);
	const historyIndex = get(historyIndexAtom);

	if (!get(hasRedo)) {
		return;
	}

	set(historyIndexAtom, historyIndex + 1);
	set(nodesStore.updateNodes, { nodes: history[historyIndex + 1], historyPush: false });
	set(nodeSelectionStore.clearSelectedNodes);
	clearDebounceTimer();
});

export const historyPush = atom(null, (get, set, params?: { nodes?: Node[]; delay?: number, compareBeforePush?: boolean }) => {
	clearDebounceTimer();

	const delay = params?.delay || 0;
	const nodes = params?.nodes || get(nodesStore.nodesAtom);
	const history = get(historyAtom);
	const historyIndex = get(historyIndexAtom);

	const croppedHistory = history.slice(0, historyIndex + 1);
	const newHistory = [...croppedHistory, nodes];

	if (params?.compareBeforePush) {
		const lastHistory = history[historyIndex]

		if (isEqual(lastHistory, nodes)) {
			return
		}
	}

	if (delay > 0) {
		debounceTimer = setTimeout(() => {
			set(historyAtom, newHistory);
			set(historyIndexAtom, historyIndex + 1);
		}, delay);
	} else {
		set(historyAtom, newHistory);
		set(historyIndexAtom, historyIndex + 1);
	}
});
