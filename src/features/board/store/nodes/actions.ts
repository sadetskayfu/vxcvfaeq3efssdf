import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { myBoardsStore } from '@/features/my-boards';
import { myLocalStorage } from '@/shared/lib/local-storage';
import {
	getNodesBounds,
	isLineNode,
	mirrorBoxNode,
	mirrorDrawnLineNode,
	mirrorLineNode,
} from '../../utils/nodes';
import { boardStore } from '../board';
import { historyStore } from '../history';
import { editableNodeAtom, nodesAtom, nodeTreeAtom, selectedNodeIdsAtom } from './state';
import type { MyNode } from '../../model/nodes';
import type { Direction } from '../../types';
import type Konva from 'konva';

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

		set(editableNodeAtom, null);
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
		set(editableNodeAtom, null);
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

export const mirrorSelectedNodes = atom(
	null,
	(get, set, direction: Direction, nodeRefs: Map<string, Konva.Node>) => {
		const tree = get(nodeTreeAtom);
		const selectedNodeIds = get(selectedNodeIdsAtom);
		const boardSettings = get(boardStore.boardSettingsAtom);

		if (selectedNodeIds.size === 0) {
			return;
		}

		const nodesBounds = getNodesBounds(selectedNodeIds, nodeRefs, 'stage');

		const worldAxis =
			direction === 'horizontal'
				? (nodesBounds.x + nodesBounds.x + nodesBounds.width) / 2
				: (nodesBounds.y + nodesBounds.y + nodesBounds.height) / 2;

		let hasChanged = false;

		const updatedNodes = tree.nodes.map(node => {
			if (selectedNodeIds.has(node.id)) {
				const parentOrigin = tree.originOf(node.id);

				const axisInParentSpace =
					direction === 'horizontal' ? worldAxis - parentOrigin.x : worldAxis - parentOrigin.y;

				if (node.type === 'drawnLine') {
					const mirroredNode = mirrorDrawnLineNode(
						node,
						direction,
						axisInParentSpace,
						boardSettings.snapToPixel
					);

					if (isEqual(node, mirroredNode)) {
						return node;
					}

					hasChanged = true;

					return mirroredNode;
				}

				if (isLineNode(node)) {
					const mirroredNode = mirrorLineNode(
						node,
						direction,
						axisInParentSpace,
						boardSettings.snapToPixel
					);

					if (isEqual(node, mirroredNode)) {
						return node;
					}

					hasChanged = true;

					return mirroredNode;
				}

				const mirroredNode = mirrorBoxNode(
					node,
					direction,
					axisInParentSpace,
					boardSettings.snapToPixel
				);

				if (isEqual(node, mirroredNode)) {
					return node;
				}

				hasChanged = true;

				return mirroredNode;
			}

			return node;
		});

		if (hasChanged) {
			set(updateNodes, { nodes: updatedNodes, historyDelay: 0 });
		}
	}
);
