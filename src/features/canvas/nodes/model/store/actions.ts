import { atom } from 'jotai';
import { v4 } from 'uuid';
import { templateStore, updateStoredNodes } from '@/features/templates';
import { historyStore } from '../../../history';
import { nodeSelectionStore } from '../../../node-selection';
import { copiedNodesAtom, nodesAtom } from './state';
import type { ArrowNode, EllipseShape, LineNode, Node, RectangleShape } from '../types';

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

export const createRectangle = atom(
	null,
	(_, set, { x, y, height, width }: { x: number; y: number; width: number; height: number }) => {
		const id = v4();
		const newNode: RectangleShape = {
			id,
			type: 'Rectangle',
			x: x,
			y: y,
			width: width,
			height: height,
			rotation: 0,
			skewX: 0,
			skewY: 0,
			color: null,
			opacity: 1,
			cornerRadius: 0,
			borderColor: 1,
			borderOpacity: 1,
			borderWidth: 10,
		};

		set(updateNodes, prev => [...prev, newNode]);
		set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
		//set(nodeCustomizationStore.nodeIdInEditAtom, id);
	}
);

export const createEllipse = atom(
	null,
	(
		_,
		set,
		{ x, y, radiusX, radiusY }: { x: number; y: number; radiusX: number; radiusY: number }
	) => {
		const id = v4();
		const newNode: EllipseShape = {
			id,
			type: 'Ellipse',
			x,
			y,
			radiusX,
			radiusY,
			rotation: 0,
			skewX: 0,
			skewY: 0,
			color: null,
			opacity: 1,
			borderColor: 1,
			borderOpacity: 1,
			borderWidth: 1,
		};

		set(updateNodes, prev => [...prev, newNode]);
		set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
		//set(nodeCustomizationStore.nodeIdInEditAtom, id);
	}
);

export const createLine = atom(null, (_, set, { points }: { points: number[] }) => {
	const id = v4();
	const newNode: LineNode = {
		id: id,
		type: 'Line',
		points: points,
		color: 1,
		opacity: 1,
		size: 2,
	};

	set(updateNodes, prev => [...prev, newNode]);
	set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
	// set(nodeCustomizationStore.nodeIdInEditAtom, id);
});

export const createArrow = atom(null, (_, set, { points }: { points: number[] }) => {
	const id = v4();
	const newNode: ArrowNode = {
		id: id,
		type: 'Arrow',
		points: points,
		color: 1,
		opacity: 1,
		size: 2,
	};

	set(updateNodes, prev => [...prev, newNode]);
	set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
	// set(nodeCustomizationStore.nodeIdInEditAtom, id);
});
