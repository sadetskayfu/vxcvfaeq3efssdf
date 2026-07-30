import { atom } from 'jotai';
import { v4 } from 'uuid';
import { drawingStore } from '@/features/canvas/drawing';
import { localStorageStore } from '@/features/local-storage';
import { historyStore } from '../../../history';
import { nodeSelectionStore } from '../../../node-selection';
import { copiedNodesAtom, nodesAtom } from './state';
import type { DrawnLineNode, EllipseShape, LineNode, LinePoint, Node, RectangleShape } from '../types';
import { nodeCustomizationStore } from '@/features/canvas/node-customization';
import { omit } from '@/shared/helpers';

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

			if (historyPush) {
				set(historyStore.historyPush, { nodes: resolveNodes, delay: historyDelay });
			}

			if (updateLocalStorage) {
				set(localStorageStore.setNodes, { nodes: resolveNodes, delay: storageDelay });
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

	console.log('Paste nodes')

	set(updateNodes, { nodes: [...nodes, ...nodesToPaste] });
	set(nodeSelectionStore.selectedNodeIdsAtom, selectedIds);
});

export const createRectangle = atom(
	null,
	(get, set, { x, y, height, width }: { x: number; y: number; width: number; height: number }) => {
		const defaultStyles = get(nodeCustomizationStore.defaultShapeStylesAtom)
		const id = v4();

		const newNode: RectangleShape = {
			id,
			type: 'Rectangle',
			x: x,
			y: y,
			width: width,
			height: height,
			rotation: 0,
			...defaultStyles,
		};

		set(updateNodes, { nodes: prev => [...prev, newNode] });
		set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
	}
);

export const createEllipse = atom(
	null,
	(
		get,
		set,
		{ x, y, radiusX, radiusY }: { x: number; y: number; radiusX: number; radiusY: number }
	) => {
		const defaultStyles = get(nodeCustomizationStore.defaultShapeStylesAtom)

		const id = v4();
		const newNode: EllipseShape = {
			id,
			type: 'Ellipse',
			x,
			y,
			radiusX,
			radiusY,
			rotation: 0,
			...omit(defaultStyles, ['cornerRadius'])
		};

		set(updateNodes, { nodes: prev => [...prev, newNode] });
		set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
	}
);

export const createLine = atom(null, (get, set, points: LinePoint[]) => {
	const defaultStyles = get(nodeCustomizationStore.defaultLineStylesAtom)
	const id = v4();

	const newNode: LineNode = {
		id: id,
		type: 'Line',
		points: points,
		...defaultStyles
	};

	set(updateNodes, { nodes: prev => [...prev, newNode] });
	set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
});

export const createArrow = atom(null, (get, set, points: LinePoint[]) => {
	const defaultStyles = get(nodeCustomizationStore.defaultLineStylesAtom)
	const id = v4();

	const newNode: LineNode = {
		id: id,
		type: 'Arrow',
		points: points,
		...defaultStyles
	};

	set(updateNodes, { nodes: prev => [...prev, newNode] });
	set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
});

export const createDrawnLine = atom(null, (get, set, points: number[][]) => {
	const preset = get(drawingStore.getActivePreset);
	const id = v4();

	const newNode: DrawnLineNode = {
		id: id,
		type: 'DrawnLine',
		x: 0,
		y: 0,
		scaleX: 1,
		scaleY: 1,
		rotation: 0,
		points: points,
		...preset
	};

	set(updateNodes, { nodes: prev => [...prev, newNode] });
});
