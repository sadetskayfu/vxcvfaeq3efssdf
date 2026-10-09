import { atom } from 'jotai';
import { v4 } from 'uuid';
import { omit } from '@/shared/helpers';
import { drawingStore } from '../../../drawing';
import { nodeCustomizationStore } from '../../../node-customization';
import { nodeSelectionStore } from '../../../node-selection';
import { nodesStore } from '../../../nodes';
import type {
	DrawnLineNode,
	EllipseNode,
	FrameNode,
	ImageNode,
	LineNode,
	LinePoint,
	RectangleNode,
	TextNode,
} from '../../../nodes';

export const createFrame = atom(null, (get, set, params: { x: number; y: number; width: number; height: number }) => {
	const defaultStyles = get(nodeCustomizationStore.defaultFrameStylesAtom);

	const frame: FrameNode = {
		id: v4(),
		type: 'Frame',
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
			/** Key of the stored file, preferred over the inline bitmap. */
			assetId?: string;
			/** Inline bitmap, written when the browser has no file storage. */
			src?: string;
		}
	) => {
		const id = v4();

		const newNode: ImageNode = {
			id,
			type: 'Image',
			rotation: 0,
			x: params.x,
			y: params.y,
			width: params.width,
			height: params.height,
			...(params.assetId ? { assetId: params.assetId } : {}),
			...(params.src ? { src: params.src } : {}),
		};

		set(nodesStore.updateNodes, { nodes: prev => [...prev, newNode] });
		set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
	}
);

export const createRectangle = atom(
	null,
	(get, set, params: { x: number; y: number; width: number; height: number }) => {
		const defaultStyles = get(nodeCustomizationStore.defaultShapeStylesAtom);
		const id = v4();

		const newNode: RectangleNode = {
			id,
			type: 'Rectangle',
			rotation: 0,
			text: [{ type: 'paragraph', children: [{ text: '' }] }],
			...params,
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
		params: { x: number; y: number; radiusX: number; radiusY: number }
	) => {
		const defaultStyles = get(nodeCustomizationStore.defaultShapeStylesAtom);

		const id = v4();
		const newNode: EllipseNode = {
			id,
			type: 'Ellipse',
			rotation: 0,
			text: [{ type: 'paragraph', children: [{ text: '' }] }],
			...params,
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
	(get, set, params: { x: number; y: number; width: number }) => {
		const defaultStyles = get(nodeCustomizationStore.defaultTextNodeStylesAtom);

		const id = v4();
		const newNode: TextNode = {
			id,
			type: 'Text',
			rotation: 0,
			text: [{ type: 'paragraph', children: [{ text: 'Text' }] }],
			...params,
			...defaultStyles,
		};

		set(nodesStore.updateNodes, { nodes: prev => [...prev, newNode] });
		set(nodeSelectionStore.selectedNodeIdsAtom, new Set([id]));
		set(nodeCustomizationStore.editableNodeIdAtom, id);
	}
);
