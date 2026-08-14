import { atom } from 'jotai';
import { v4 } from 'uuid';
import { omit } from '@/shared/helpers';
import { drawingStore } from '../../../drawing';
import { nodeCustomizationStore } from '../../../node-customization';
import { nodeSelectionStore } from '../../../node-selection';
import { nodesStore } from '../../../nodes';
import type {
	DrawnLineNode,
	EllipseShape,
	LineNode,
	LinePoint,
	RectangleShape,
	TextNode,
} from '../../../nodes';

export const createRectangle = atom(
	null,
	(get, set, { x, y, height, width }: { x: number; y: number; width: number; height: number }) => {
		const defaultStyles = get(nodeCustomizationStore.defaultShapeStylesAtom);
		const id = v4();

		const newNode: RectangleShape = {
			id,
			type: 'Rectangle',
			x: x,
			y: y,
			width: width,
			height: height,
			rotation: 0,
			text: [{ type: 'paragraph', children: [{ text: '' }] }],
			...defaultStyles,
		};

		set(nodesStore.updateNodes, { nodes: prev => [...prev, newNode] });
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
		const defaultStyles = get(nodeCustomizationStore.defaultShapeStylesAtom);

		const id = v4();
		const newNode: EllipseShape = {
			id,
			type: 'Ellipse',
			x,
			y,
			radiusX,
			radiusY,
			rotation: 0,
			text: [{ type: 'paragraph', children: [{ text: '' }] }],
			...omit(defaultStyles, ['cornerRadius']),
		};

		set(nodesStore.updateNodes, { nodes: prev => [...prev, newNode] });
		set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
	}
);

export const createLine = atom(null, (get, set, points: LinePoint[]) => {
	const defaultStyles = get(nodeCustomizationStore.defaultLineStylesAtom);
	const id = v4();

	const newNode: LineNode = {
		id: id,
		type: 'Line',
		points: points,
		...defaultStyles,
	};

	set(nodesStore.updateNodes, { nodes: prev => [...prev, newNode] });
	set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
});

export const createArrow = atom(null, (get, set, points: LinePoint[]) => {
	const defaultStyles = get(nodeCustomizationStore.defaultLineStylesAtom);
	const id = v4();

	const newNode: LineNode = {
		id: id,
		type: 'Arrow',
		points: points,
		...defaultStyles,
	};

	set(nodesStore.updateNodes, { nodes: prev => [...prev, newNode] });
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
		...preset,
	};

	set(nodesStore.updateNodes, { nodes: prev => [...prev, newNode] });
});

export const createText = atom(
	null,
	(get, set, { x, y, width }: { x: number; y: number; width: number }) => {
		const defaultStyles = get(nodeCustomizationStore.defaultTextNodeStylesAtom);

		const id = v4();
		const newNode: TextNode = {
			id,
			type: 'Text',
			x,
			y,
			width,
			rotation: 0,
			text: [{ type: 'paragraph', children: [{ text: 'Text' }] }],
			...defaultStyles,
		};

		set(nodesStore.updateNodes, { nodes: prev => [...prev, newNode] });
		set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
		set(nodeCustomizationStore.editableNodeIdAtom, id);
	}
);
