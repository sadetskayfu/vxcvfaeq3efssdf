import { atom } from 'jotai';
import { nodeSelectionStore } from '../../node-selection';
import { nodesStore } from '../../nodes';
import type { Node } from '../../nodes';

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

export const historyPush = atom(null, (get, set, params?: { nodes?: Node[]; delay?: number }) => {
	clearDebounceTimer();

	const delay = params?.delay || 0
	const nodes = params?.nodes || get(nodesStore.nodesAtom);
	const history = get(historyAtom);
	const historyIndex = get(historyIndexAtom);
	//const prevNodes = history[historyIndex];

	let hasChange = true;

	// if (prevNodes.length !== nodes.length) {
	// 	hasChange = true;
	// }

	// if (!hasChange) {
	// 	for (const [index, prevNode] of prevNodes.entries()) {
	// 		const node = nodes[index];

	// 		if (
	// 			node.id !== prevNode.id ||
	// 			node.type !== prevNode.type ||
	// 			node.color !== prevNode.color ||
	// 			node.opacity !== prevNode.opacity
	// 		) {
	// 			hasChange = true;
	// 			break;
	// 		}

	// 		if (isShapeNode(node) && isShapeNode(prevNode)) {
	// 			if (
	// 				Math.round(node.x) !== Math.round(prevNode.x) ||
	// 				Math.round(node.y) !== Math.round(prevNode.y) ||
	// 				Math.round(node.rotation) !== Math.round(prevNode.rotation) ||
	// 				Math.round(node.skewX) !== Math.round(prevNode.skewX) ||
	// 				Math.round(node.skewY) !== Math.round(prevNode.skewY) ||
	// 				node.borderWidth !== prevNode.borderWidth ||
	// 				node.borderStyle !== prevNode.borderStyle ||
	// 				node.borderColor !== prevNode.borderColor ||
	// 				node.borderOpacity !== prevNode.borderOpacity
	// 			) {
	// 				hasChange = true;
	// 				break;
	// 			}
	// 		}

	// 		if (
	// 			isShapeNode(node) &&
	// 			isShapeNode(prevNode) &&
	// 			node.type !== 'Ellipse' &&
	// 			prevNode.type !== 'Ellipse'
	// 		) {
	// 			if (
	// 				Math.round(node.width) !== Math.round(prevNode.width) ||
	// 				Math.round(node.height) !== Math.round(prevNode.height)
	// 			) {
	// 				hasChange = true;
	// 				break;
	// 			}

	// 			for (let i = 0; i < node.cornerRadius.length; i++) {
	// 				if (node.cornerRadius[i] !== prevNode.cornerRadius[i]) {
	// 					hasChange = true;
	// 					break;
	// 				}
	// 			}

	// 			if (hasChange) break;
	// 		}

	// 		if (node.type === 'Ellipse' && prevNode.type === 'Ellipse') {
	// 			if (
	// 				Math.round(node.radiusX) !== Math.round(prevNode.radiusX) ||
	// 				Math.round(node.radiusY) !== Math.round(prevNode.radiusY)
	// 			) {
	// 				hasChange = true;
	// 				break;
	// 			}
	// 		}

	// 		if (node.type === 'DrawnLine' && prevNode.type === 'DrawnLine') {

	// 		}

	// 		if (isLineNode(node) && isLineNode(prevNode)) {
	// 			if (node.size !== prevNode.size) {
	// 				hasChange = true;
	// 				break;
	// 			}

	// 			for (let i = 0; i < node.points.length; i++) {
	// 				if (Math.round(node.points[i]) !== Math.round(prevNode.points[i])) {
	// 					hasChange = true;
	// 					break;
	// 				}
	// 			}

	// 			if (hasChange) break;
	// 		}
	// 	}
	// }

	if (hasChange) {
		const croppedHistory = history.slice(0, historyIndex + 1);
		const newHistory = [...croppedHistory, nodes];

		if (delay > 0) {
			debounceTimer = setTimeout(() => {
				set(historyAtom, newHistory);
				set(historyIndexAtom, historyIndex + 1);
			}, delay);
		} else {
			set(historyAtom, newHistory);
			set(historyIndexAtom, historyIndex + 1);
		}
	}
});
