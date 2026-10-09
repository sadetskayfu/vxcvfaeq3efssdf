import { atom } from 'jotai';
import { v4 } from 'uuid';
import { localStorageStore } from '@/features/local-storage';
import { historyStore } from '../../../history';
import { nodeSelectionStore } from '../../../node-selection';
import { offsetNode } from '../../helpers/offset-node';
import { copiedNodesAtom, nodeRectsAtom, nodesAtom } from './state';
import type {
	Node,
} from '../types';
import { isNotEmptyText } from '@/shared/ui/editable';
import { boardStore } from '@/features/board/model';
import type { Position, Rect } from '@/features/board/types';
import { isEqual } from 'lodash';

export const setNodeRects = atom(null, (get, set, rects: Record<string, Rect>) => {
	const nodeRects = get(nodeRectsAtom)

	if (isEqual(nodeRects, rects)) {
		return;
	}

	set(nodeRectsAtom, rects);
});

export const updateNodes = atom(
	null,
	(
		_,
		set,
		{
			nodes,
			historyPush = true,
			updateLocalStorage = true,
			historyDelay = 0,
			storageDelay = 0,
		}: {
			nodes: Node[] | ((nodes: Node[]) => Node[]);
			historyPush?: boolean;
			updateLocalStorage?: boolean;
			historyDelay?: number;
			storageDelay?: number;
		}
	) => {
		set(nodesAtom, prevNodes => {
			const resolveNodes = typeof nodes === 'function' ? nodes(prevNodes) : nodes;

			const adjustedNodes = resolveNodes.filter((node) => {
				if (node.type === 'Text') {
					return isNotEmptyText(node.text) ? true : false
				}

				return true
			})

			if (historyPush) {
				set(historyStore.historyPush, { nodes: adjustedNodes, delay: historyDelay });
			}

			if (updateLocalStorage) {
				set(localStorageStore.setNodes, { nodes: adjustedNodes, delay: storageDelay });
			}

			return adjustedNodes;
		});
	}
);

export const deleteNodes = atom(null, (get, set) => {
	const nodes = get(nodesAtom);
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return;
	}

	const newNodes = nodes.filter(node => !selectedNodeIds.has(node.id));

	set(updateNodes, { nodes: newNodes });
	set(nodeSelectionStore.clearSelectedNodes);
});

export const copyNodes = atom(null, (get, set) => {
	const nodes = get(nodesAtom);
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return;
	}

	const copiedNodes = nodes.filter(node => selectedNodeIds.has(node.id));

	set(copiedNodesAtom, copiedNodes);
	set(boardStore.isInternalCopyLatestAtom, true)
});

export const pasteNodes = atom(null, (get, set, params?: { offset?: Position }) => {
	const nodes = get(nodesAtom);
	const copiedNodes = get(copiedNodesAtom);

	if (copiedNodes.length === 0) {
		return;
	}

	const offset = params?.offset;

	const selectedIds = new Set<string>();
	const nodesToPaste = copiedNodes.map(node => {
		const id = v4();
		selectedIds.add(id);
		return { ...(offset ? offsetNode(node, offset) : node), id };
	});

	console.log('Paste nodes');

	set(updateNodes, { nodes: [...nodes, ...nodesToPaste] });
	set(nodeSelectionStore.selectedNodeIdsAtom, selectedIds);
});
