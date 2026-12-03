import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { nodesStore } from '../nodes';
import { hasRedo, hasUndo } from './selectors';
import { historyAtom, historyIndexAtom } from './state';
import type { MyNode } from '../../model/nodes';

const HISTORY_DEFAULT_UPDATE_DELAY = 300;

let delayTimer: ReturnType<typeof setTimeout> | null = null;

export const clearDelayTimer = () => {
	if (delayTimer) {
		clearTimeout(delayTimer);
		delayTimer = null;
	}
};

export const undo = atom(null, (get, set) => {
	if (!get(hasUndo)) {
		return;
	}

	const history = get(historyAtom);
	const historyIndex = get(historyIndexAtom);

	set(historyIndexAtom, historyIndex - 1);
	set(nodesStore.updateNodes, { nodes: history[historyIndex - 1], historyPush: false });
	set(nodesStore.clearSelectedNodes);
	clearDelayTimer();
});

export const redo = atom(null, (get, set) => {
	if (!get(hasRedo)) {
		return;
	}

	const history = get(historyAtom);
	const historyIndex = get(historyIndexAtom);

	set(historyIndexAtom, historyIndex + 1);
	set(nodesStore.updateNodes, { nodes: history[historyIndex + 1], historyPush: false });
	set(nodesStore.clearSelectedNodes);
	clearDelayTimer();
});

export const clearHistory = atom(null, (_, set) => {
	set(historyAtom, []);
	set(historyIndexAtom, 0);
	clearDelayTimer();
});

export const historyPush = atom(
	null,
	(
		get,
		set,
		{
			nodes,
			compareBeforePush,
			delay = HISTORY_DEFAULT_UPDATE_DELAY,
		}: { nodes?: MyNode[]; delay?: number; compareBeforePush?: boolean }
	) => {
		clearDelayTimer();

		const resolvedNodes = nodes || get(nodesStore.nodesAtom);
		const history = get(historyAtom);
		const historyIndex = get(historyIndexAtom);

		const updateHistory = () => {
			let hasChanged = true;

			if (compareBeforePush) {
				const lastHistory = history[historyIndex];

				if (isEqual(lastHistory, resolvedNodes)) {
					hasChanged = false;
				}
			}

			if (hasChanged) {
				const croppedHistory = history.slice(0, historyIndex + 1);
				const newHistory = [...croppedHistory, resolvedNodes];

				set(historyAtom, newHistory);
				set(historyIndexAtom, historyIndex + 1);
			}
		};

		if (delay > 0) {
			delayTimer = setTimeout(() => {
				updateHistory();
			}, delay);
		} else {
			updateHistory();
		}
	}
);
