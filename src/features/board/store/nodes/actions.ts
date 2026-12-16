import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { myBoardsStore } from '@/features/my-boards';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { historyStore } from '../history';
import { nodeIdWhileEditingAtom, nodesAtom, nodeTreeAtom, selectedNodeIdsAtom } from './state';
import type { MyNode } from '../../model/nodes';

export const selectNodes = atom(
	null,
	(get, set, nodeIds: Set<string>, mod: 'replace' | 'add' | 'toggle') => {
		const tree = get(nodeTreeAtom);
		const currentSelectedIds = get(selectedNodeIdsAtom);
		let newSelectedIds: Set<string> = new Set();

		if (mod === 'replace') {
			newSelectedIds = new Set(nodeIds);
		} else if (mod === 'add') {
			newSelectedIds = new Set(currentSelectedIds);

			nodeIds.forEach(nodeId => {
				newSelectedIds.add(nodeId);
			});
		} else {
			newSelectedIds = new Set(currentSelectedIds);

			nodeIds.forEach(nodeId => {
				if (newSelectedIds.has(nodeId)) {
					newSelectedIds.delete(nodeId);
				} else {
					newSelectedIds.add(nodeId);
				}
			});
		}

		const toRemove: string[] = [];

		newSelectedIds.forEach(id => {
			if (tree.ancestors(id).some(a => newSelectedIds.has(a))) {
				toRemove.push(id);
			}
		});

		toRemove.forEach(id => newSelectedIds.delete(id));

		set(nodeIdWhileEditingAtom, null);
		set(selectedNodeIdsAtom, prev => {
			if (isEqual(prev, newSelectedIds)) {
				return prev;
			}

			return newSelectedIds;
		});
	}
);

export const clearSelectedNodes = atom(null, (get, set) => {
	const selectedNodeIds = get(selectedNodeIdsAtom);

	if (selectedNodeIds.size > 0) {
		set(nodeIdWhileEditingAtom, null);
		set(selectedNodeIdsAtom, new Set());
	}
});

export const updateNodes = atom(
	null,
	(
		get,
		set,
		{
			nodes,
			historyPush = true,
			updateLocalStorage = true,
			compareBeforeHistoryPush,
			historyDelay,
			storageDelay,
		}: {
			nodes: MyNode[] | ((nodes: MyNode[]) => MyNode[]);
			historyPush?: boolean;
			compareBeforeHistoryPush?: boolean;
			updateLocalStorage?: boolean;
			historyDelay?: number;
			storageDelay?: number;
		}
	) => {
		const activeBoardId = get(myBoardsStore.activeBoardIdAtom);
		const currentNodes = get(nodesAtom);
		const resolvedNodes = typeof nodes === 'function' ? nodes(currentNodes) : nodes;

		if (historyPush) {
			set(historyStore.historyPush, {
				nodes: resolvedNodes,
				delay: historyDelay,
				compareBeforePush: compareBeforeHistoryPush,
			});
		}

		if (updateLocalStorage && activeBoardId) {
			myLocalStorage.setItem({
				key: myLocalStorage.getKey([myLocalStorage.keys.Nodes, activeBoardId]),
				item: resolvedNodes,
				delay: storageDelay,
			});
		}

		set(nodesAtom, resolvedNodes);
	}
);

export const deleteNodes = atom(null, (get, set, nodeIds: Set<string>) => {
	const nodes = get(nodesAtom);

	if (nodeIds.size === 0) {
		return;
	}

	const tree = get(nodeTreeAtom);

	const withDescendants = new Set([...nodeIds]);

	nodeIds.forEach(id => {
		const descendants = tree.descendants(id);

		descendants.forEach(id => {
			withDescendants.add(id);
		});
	});

	const newNodes = nodes.filter(node => !withDescendants.has(node.id));

	set(updateNodes, { nodes: newNodes, historyDelay: 0 });
	set(clearSelectedNodes);
});

export const deleteSelectedNodes = atom(null, (get, set) => {
	const selectedNodeIds = get(selectedNodeIdsAtom);

	set(deleteNodes, selectedNodeIds);
});

// export const setFigureType = atom(null, (get, set, figureType: FigureType) => {
// 	const nodes = get(nodesAtom);
// 	const selectedFigureIds = get(getSelectedNodeIdsByType('figure'));

// 	if (selectedFigureIds.size === 0) {
// 		return;
// 	}

// 	let hasChanged: boolean = false;

// 	const updatedNodes = nodes.map(node => {
// 		if (selectedFigureIds.has(node.id) && isFigureNode(node) && node.subType !== figureType) {
// 			hasChanged = true;

// 			return { ...node, subType: figureType };
// 		}

// 		return node;
// 	});

// 	if (hasChanged) {
// 		set(updateNodes, { nodes: updatedNodes, historyDelay: 0 });
// 	}
// });

// type SetNodeStylesParams = {
// 	[K in NodeType]: { nodeType: K; styles: Partial<NodeStylesMap[K]> };
// }[NodeType];

// export const setNodeStyles = atom(null, (get, set, { nodeType, styles }: SetNodeStylesParams) => {
// 	const nodes = get(nodesAtom);
// 	const selectedNodeIds = get(getSelectedNodeIdsByType(nodeType));
// 	const defaultNodeStyles = get(defaultNodeStylesAtom);

// 	if (selectedNodeIds.size === 0) {
// 		return;
// 	}

// 	let hasChanged: boolean = false;

// 	const updatedNodes = nodes.map(node => {
// 		if (!selectedNodeIds.has(node.id) || node.type !== nodeType) {
// 			return node;
// 		}

// 		const newStyles = { ...node.styles, ...styles };

// 		if (isEqual(node.styles, newStyles)) {
// 			return node;
// 		}

// 		hasChanged = true;

// 		return { ...node, styles: newStyles } as MyNode;
// 	});

// 	if (hasChanged) {
// 		set(updateNodes, {
// 			nodes: updatedNodes,
// 			compareBeforeHistoryPush: true,
// 		});

// 		if (nodeType !== 'image' && nodeType !== 'drawnLine') {
// 			const newDefaultNodeStyles: DefaultNodeStyles = {
// 				...defaultNodeStyles,
// 				[nodeType]: { ...defaultNodeStyles[nodeType], ...styles },
// 			};

// 			set(defaultNodeStylesAtom, newDefaultNodeStyles);

// 			const activeBoardId = get(myBoardsStore.activeBoardIdAtom);

// 			if (activeBoardId) {
// 				myLocalStorage.setItem({
// 					item: newDefaultNodeStyles,
// 					key: myLocalStorage.getKey([myLocalStorage.keys.DefaultNodeStyles, activeBoardId]),
// 				});
// 			}
// 		}
// 	}
// });
