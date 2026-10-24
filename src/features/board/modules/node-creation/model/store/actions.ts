import { atom } from 'jotai';
import { v4 } from 'uuid';
import { drawingStore } from '../../../drawing';
import { nodeCustomizationStore } from '../../../node-customization';
import { nodeSelectionStore } from '../../../node-selection';
import { nodesStore } from '../../../nodes';
import type {
	DrawnLineNode,
	FigureNode,
	FigureType,
	FrameNode,
	ImageNode,
	LineNode,
	LinePoint,
	TextNode,
} from '../../../nodes';

export const createFrame = atom(null, (get, set, params: { x: number; y: number; width: number; height: number }) => {
	const defaultStyles = get(nodeCustomizationStore.defaultFrameStylesAtom);

	const frame: FrameNode = {
		id: v4(),
		type: 'frame',
		...params,
		...defaultStyles
	}

	set(nodesStore.updateNodes, { nodes: prev => [...prev, frame] });
})

export const createImage = atom(
	null,
	(
		_,
		set,
		params: {
			x: number;
			y: number;
			width: number;
			height: number;
			assetId?: string;
			src?: string;
		}
	) => {
		const id = v4();

		const newNode: ImageNode = {
			id,
			type: 'image',
			rotation: 0,
			x: params.x,
			y: params.y,
			width: params.width,
			height: params.height,
			opacity: 1,
			cornerRadius: [0, 0, 0, 0],
			...(params.assetId ? { assetId: params.assetId } : {}),
			...(params.src ? { src: params.src } : {}),
		};

		set(nodesStore.updateNodes, { nodes: prev => [...prev, newNode] });
		set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
	}
);

export const createFigure = atom(
	null,
	(get, set, params: { x: number; y: number; width: number; height: number, subType: FigureType }) => {
		const defaultStyles = get(nodeCustomizationStore.defaultFigureStylesAtom);
		const id = v4();

		const newNode: FigureNode = {
			id,
			type: 'figure',
			rotation: 0,
			text: [{ type: 'paragraph', children: [{ text: '' }] }],
			...params,
			...defaultStyles,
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
		type: 'line',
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
		type: 'drawnLine',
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
	(get, set, params: { x: number; y: number; width: number }) => {
		const defaultStyles = get(nodeCustomizationStore.defaultTextNodeStylesAtom);

		const id = v4();
		const newNode: TextNode = {
			id,
			type: 'text',
			rotation: 0,
			text: [{ type: 'paragraph', children: [{ text: 'Text' }] }],
			...params,
			...defaultStyles,
		};

		set(nodesStore.updateNodes, { nodes: prev => [...prev, newNode] });
		set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
		set(nodesStore.editableNodeIdAtom, id);
	}
);
