import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { v4 } from 'uuid';
import { boardStore } from '@/features/board/model';
import { localStorageStore } from '@/features/local-storage';
import { isNotEmptyText } from '@/shared/ui/editable';
import { historyStore } from '../../../history';
import { nodeSelectionStore } from '../../../node-selection';
import { offsetNode } from '../../helpers/offset-node';
import { copiedNodeRectsAtom, copiedNodesAtom, nodeRectsAtom, nodesAtom } from './state';
import type { Node } from '../types';
import type { Position, Rect } from '@/features/board/types';
import { getRectsBounds } from '../../helpers';

export const setNodeRects = atom(null, (get, set, rects: Record<string, Rect>) => {
	const nodeRects = get(nodeRectsAtom);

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
			compareBeforeHistoryPush,
			historyDelay = 0,
			storageDelay = 0,
		}: {
			nodes: Node[] | ((nodes: Node[]) => Node[]);
			historyPush?: boolean;
			compareBeforeHistoryPush?: boolean
			updateLocalStorage?: boolean;
			historyDelay?: number;
			storageDelay?: number;
		}
	) => {
		set(nodesAtom, prevNodes => {
			const resolveNodes = typeof nodes === 'function' ? nodes(prevNodes) : nodes;

			const adjustedNodes = resolveNodes.filter(node => {
				if (node.type === 'text') {
					return isNotEmptyText(node.text) ? true : false;
				}

				return true;
			});

			if (historyPush) {
				set(historyStore.historyPush, { nodes: adjustedNodes, delay: historyDelay, compareBeforePush: compareBeforeHistoryPush });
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
	const nodeRects = get(nodeRectsAtom)
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return;
	}

	const copiedNodes = nodes.filter(node => selectedNodeIds.has(node.id));
	const copiedNodeRects = copiedNodes.map((node) => nodeRects[node.id])

	set(copiedNodesAtom, copiedNodes);
	set(copiedNodeRectsAtom, copiedNodeRects)
	set(boardStore.isInternalCopyLatestAtom, true);
});

export const pasteNodes = atom(null, (get, set, positionToPaste: Position) => {
	const nodes = get(nodesAtom);
	const copiedNodes = get(copiedNodesAtom);
	const copiedNodeRects = get(copiedNodeRectsAtom)

	if (copiedNodes.length === 0) {
		return;
	}

	const selectedIds = new Set<string>();

	const offset: Position = {
		x: 0,
		y: 0
	}
	const rectBounds = getRectsBounds(copiedNodeRects);

	if (rectBounds) {
		offset.x = positionToPaste.x - (rectBounds.x + rectBounds.width / 2)
		offset.y = positionToPaste.y - (rectBounds.y + rectBounds.height / 2)
	}

	const nodesToPaste = copiedNodes.map(node => {
		const id = v4();
		selectedIds.add(id);

		return { ...offsetNode(node, offset), id };
	});

	set(updateNodes, { nodes: [...nodes, ...nodesToPaste] });
	set(nodeSelectionStore.selectedNodeIdsAtom, selectedIds);
});
