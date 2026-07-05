import { atom } from 'jotai';
import { v4 } from 'uuid';
import { historyStore } from '../../history';
import { nodeSelectionStore } from '../../node-selection';
import { MIN_NODE_SIZE } from '../constants';
import { copiedNodesAtom, creationRectAtom, nodesAtom } from './state';
import type { Node, ShapeNode } from '../types';
import type { Position } from '@/features/canvas-practice/types';
import { templateStore, updateStoredNodes } from '@/features/templates-practice';

export const updateNodes = atom(
	null,
	(
		get,
		set,
		nodes: Node[] | ((nodes: Node[]) => Node[]),
		historyPush: boolean = true,
		updateLocalStorage: boolean = true
	) => {
		set(nodesAtom, prevNodes => {
			const resolveNodes = typeof nodes === 'function' ? nodes(prevNodes) : nodes;
			
			if (updateLocalStorage) {
				const templateId = get(templateStore.activeTemplateIdAtom);

				if (templateId) {
					updateStoredNodes(templateId, resolveNodes);
				}
			}

			if (historyPush) {
				const history = get(historyStore.historyAtom);
				const historyIndex = get(historyStore.historyIndexAtom);

				const croppedHistory = history.slice(0, historyIndex + 1);

				const newHistory = [...croppedHistory, resolveNodes];

				set(historyStore.historyAtom, newHistory);
				set(historyStore.historyIndexAtom, historyIndex + 1);
			}

			return resolveNodes;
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

	set(updateNodes, newNodes);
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
});

export const pasteNodes = atom(null, (get, set) => {
	const nodes = get(nodesAtom);
	const copiedNodes = get(copiedNodesAtom);

	if (copiedNodes.length === 0) {
		return;
	}

	const selectedIds = new Set<string>();
	const nodesToPaste = copiedNodes.map(node => {
		const id = v4();
		selectedIds.add(id);
		return { ...node, id };
	});

	set(updateNodes, [...nodes, ...nodesToPaste]);
	set(nodeSelectionStore.selectedNodeIdsAtom, selectedIds);
});

export const addShapeNode = atom(null, (get, set, cursorPosition: Position | null) => {
	const creationRect = get(creationRectAtom);

	const id = v4();
	const newNode: ShapeNode = {
		id,
		type: 'shape',
		x: creationRect ? Math.min(creationRect.x1, creationRect.x2) : cursorPosition?.x ?? 0,
		y: creationRect ? Math.min(creationRect.y1, creationRect.y2) : cursorPosition?.y ?? 0,
		width: creationRect
			? Math.max(Math.abs(creationRect.x2 - creationRect.x1), MIN_NODE_SIZE)
			: MIN_NODE_SIZE,
		height: creationRect
			? Math.max(Math.abs(creationRect.y2 - creationRect.y1), MIN_NODE_SIZE)
			: MIN_NODE_SIZE,
		rotation: 0,
		skewX: 0,
		skewY: 0
		//content: [{ type: 'paragraph', children: [{ text: '', fontColor: 1, backgroundColor: 1 }] }],
		// customization: {
		// 	border: DEFAULT_BORDER,
		// 	background: DEFAULT_BACKGROUND,
		// },
	};

	set(updateNodes, prev => [...prev, newNode]);
	set(creationRectAtom, null);
	set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
	//set(nodeCustomizationStore.nodeIdInEditAtom, id);
});
