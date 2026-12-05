import { atom } from 'jotai';
import { v4 } from 'uuid';
import { nodesStore } from '../nodes';
import type { FramePresetKey } from '../../model/frame-presets';
import type {
	FigureNode,
	FigureType,
	FrameNode,
	ImageNode,
	LineNode,
	LineNodePoint,
	TextNode,
} from '../../model/nodes';

export const createFrame = atom(
	null,
	(
		get,
		set,
		params: { x: number; y: number; width: number; height: number; presetKey: FramePresetKey }
	) => {
		const defaultStyles = get(nodesStore.defaultNodeStylesAtom).frame;

		const frame: FrameNode = {
			id: v4(),
			parentId: null,
			type: 'frame',
			locked: false,
			visible: true,
			styles: { ...defaultStyles },
			...params,
		};

		set(nodesStore.updateNodes, { nodes: prev => [...prev, frame], historyDelay: 0 });
	}
);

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

		const image: ImageNode = {
			id,
			parentId: null,
			type: 'image',
			rotation: 0,
			locked: false,
			visible: true,
			styles: {
				opacity: 1,
				cornerRadius: [0, 0, 0, 0],
			},
			...params,
		};

		set(nodesStore.updateNodes, { nodes: prev => [...prev, image], historyDelay: 0 });
		set(nodesStore.selectNodes, new Set([id]), 'replace');
	}
);

export const createFigure = atom(
	null,
	(
		get,
		set,
		params: { x: number; y: number; width: number; height: number; subType: FigureType }
	) => {
		const defaultStyles = get(nodesStore.defaultNodeStylesAtom).figure;
		const id = v4();

		const figure: FigureNode = {
			id,
			parentId: null,
			type: 'figure',
			rotation: 0,
			locked: false,
			visible: true,
			text: [{ type: 'paragraph', children: [{ text: '' }] }],
			styles: { ...defaultStyles },
			...params,
		};

		set(nodesStore.updateNodes, { nodes: prev => [...prev, figure], historyDelay: 0 });
		set(nodesStore.selectNodes, new Set([id]), 'replace');
	}
);

export const createLine = atom(null, (get, set, points: LineNodePoint[]) => {
	const defaultStyles = get(nodesStore.defaultNodeStylesAtom).line;
	const id = v4();

	const line: LineNode = {
		id: id,
		parentId: null,
		type: 'line',
		points: points,
		locked: false,
		visible: true,
		styles: { ...defaultStyles },
	};

	set(nodesStore.updateNodes, { nodes: prev => [...prev, line], historyDelay: 0 });
	set(nodesStore.selectNodes, new Set([id]), 'replace');
});

export const createText = atom(
	null,
	(get, set, params: { x: number; y: number; width: number }) => {
		const defaultStyles = get(nodesStore.defaultNodeStylesAtom).text;

		const id = v4();
		const text: TextNode = {
			id,
			parentId: null,
			type: 'text',
			rotation: 0,
			locked: false,
			visible: true,
			text: [{ type: 'paragraph', children: [{ text: 'Text' }] }],
			styles: { ...defaultStyles },
			...params,
		};

		set(nodesStore.updateNodes, { nodes: prev => [...prev, text], historyDelay: 0 });
		set(nodesStore.selectedNodeIdsAtom, new Set([id]));
		set(nodesStore.nodeIdWhileEditingAtom, id);
	}
);

// export const createDrawnLine = atom(null, (get, set, points: number[][]) => {
// 	const preset = get(drawingStore.getActivePreset);
// 	const id = v4();

// 	const drawnLine: DrawnLine = {
// 		id: id,
// 		type: 'drawnLine',
// 		x: 0,
// 		y: 0,
// 		scaleX: 1,
// 		scaleY: 1,
// 		rotation: 0,
// 		points: points,
// 		styles: { ...preset },
// 	};

// 	set(nodesStore.updateNodes, { nodes: prev => [...prev, drawnLine], historyDelay: 0 });
// });
