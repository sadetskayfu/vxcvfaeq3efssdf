import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { v4 } from 'uuid';
import { myBoardsStore } from '@/features/my-boards';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { INITIAL_TEXT } from '@/shared/ui/editable';
import { placeNewNode } from '../../utils/nodes';
import { boardStore } from '../board';
import { drawingPresetsStore } from '../drawing-presets';
import { nodesStore } from '../nodes';
import { nodeCounterAtom } from './state';
import type {
	DrawnLineNode,
	FigureNode,
	FigureType,
	FrameNode,
	ImageNode,
	LineNode,
	NodeCounter,
	NodeType,
	TextNode,
} from '../../model/nodes';
import type { Point } from '../../types';

export const updateNodeCounter = atom(
	null,
	(get, set, counter: ((nodeCounter: NodeCounter) => NodeCounter) | NodeCounter) => {
		const oldCounter = get(nodeCounterAtom);

		const resolvedCounter = typeof counter === 'function' ? counter(oldCounter) : counter;

		if (isEqual(oldCounter, resolvedCounter)) {
			return;
		}

		const activeBoardId = get(myBoardsStore.activeBoardIdAtom);

		if (activeBoardId) {
			myLocalStorage.setItem({
				key: myLocalStorage.getKey([myLocalStorage.keys.NodeCounter, activeBoardId]),
				item: resolvedCounter,
			});
		}

		set(nodeCounterAtom, resolvedCounter);
	}
);

export const increaseNodeCounter = atom(null, (_, set, nodeType: NodeType) => {
	set(updateNodeCounter, prev => ({ ...prev, [nodeType]: prev[nodeType] + 1 }));
});

export const createFrame = atom(
	null,
	(get, set, params: { x: number; y: number; width: number; height: number }) => {
		const nodeCounter = get(nodeCounterAtom);
		const defaultStyles = get(nodesStore.defaultNodeStylesAtom).frame;
		const { snapToPixel } = get(boardStore.boardSettingsAtom);

		const frame: FrameNode = {
			id: v4(),
			parentId: null,
			name: `Frame ${nodeCounter.frame}`,
			type: 'frame',
			locked: false,
			hidden: false,
			styles: { ...defaultStyles },
			...params,
		};

		set(nodesStore.updateNodes, {
			nodes: previousNodes => placeNewNode(previousNodes, frame, snapToPixel),
			historyDelay: 0,
		});
		set(increaseNodeCounter, 'frame');
	}
);

export const createImage = atom(
	null,
	(
		get,
		set,
		params: {
			x: number;
			y: number;
			width: number;
			height: number;
			assetId: string | null;
			src: string | null;
		}
	) => {
		const { snapToPixel } = get(boardStore.boardSettingsAtom);
		const nodeCounter = get(nodeCounterAtom);
		const defaultStyles = get(nodesStore.defaultNodeStylesAtom).image;
		const id = v4();

		const image: ImageNode = {
			id,
			parentId: null,
			name: `Image ${nodeCounter.image}`,
			type: 'image',
			rotation: 0,
			locked: false,
			hidden: false,
			styles: {
				...defaultStyles,
			},
			...params,
		};

		set(nodesStore.updateNodes, {
			nodes: previousNodes => placeNewNode(previousNodes, image, snapToPixel),
			historyDelay: 0,
		});
		set(nodesStore.selectNodes, new Set([id]), 'replace');
		set(increaseNodeCounter, 'image');
	}
);

export const createFigure = atom(
	null,
	(
		get,
		set,
		params: { x: number; y: number; width: number; height: number; subType: FigureType }
	) => {
		const { snapToPixel } = get(boardStore.boardSettingsAtom);
		const defaultStyles = get(nodesStore.defaultNodeStylesAtom).figure;
		const nodeCounter = get(nodeCounterAtom);
		const id = v4();

		const figure: FigureNode = {
			id,
			parentId: null,
			name: `Figure ${nodeCounter.figure}`,
			type: 'figure',
			rotation: 0,
			flippedX: false,
			flippedY: false,
			locked: false,
			hidden: false,
			text: INITIAL_TEXT,
			styles: { ...defaultStyles },
			...params,
		};

		set(nodesStore.updateNodes, {
			nodes: previousNodes => placeNewNode(previousNodes, figure, snapToPixel),
			historyDelay: 0,
		});
		set(nodesStore.selectNodes, new Set([id]), 'replace');
		set(increaseNodeCounter, 'figure');
	}
);

export const createLine = atom(null, (get, set, points: Point[]) => {
	const { snapToPixel } = get(boardStore.boardSettingsAtom);
	const defaultStyles = get(nodesStore.defaultNodeStylesAtom).line;
	const nodeCounter = get(nodeCounterAtom);
	const id = v4();

	const line: LineNode = {
		id: id,
		parentId: null,
		name: `Line ${nodeCounter.line}`,
		type: 'line',
		points: points,
		locked: false,
		hidden: false,
		styles: { ...defaultStyles },
	};

	set(nodesStore.updateNodes, {
		nodes: previousNodes => placeNewNode(previousNodes, line, snapToPixel),
		historyDelay: 0,
	});
	set(nodesStore.selectNodes, new Set([id]), 'replace');
	set(increaseNodeCounter, 'line');
});

export const createText = atom(
	null,
	(get, set, params: { x: number; y: number; width: number }) => {
		const { snapToPixel } = get(boardStore.boardSettingsAtom);
		const defaultStyles = get(nodesStore.defaultNodeStylesAtom).text;
		const nodeCounter = get(nodeCounterAtom);
		const id = v4();

		const text: TextNode = {
			id,
			parentId: null,
			name: `Text ${nodeCounter.text}`,
			type: 'text',
			rotation: 0,
			locked: false,
			hidden: false,
			text: INITIAL_TEXT,
			styles: { ...defaultStyles },
			height: 0,
			...params,
		};

		set(nodesStore.updateNodes, {
			nodes: previousNodes => placeNewNode(previousNodes, text, snapToPixel),
			historyDelay: 0,
		});
		set(nodesStore.selectedNodeIdsAtom, new Set([id]));
		set(increaseNodeCounter, 'text');
	}
);

export const createDrawnLine = atom(null, (get, set, points: Point[]) => {
	const { snapToPixel } = get(boardStore.boardSettingsAtom);
	const nodeCounter = get(nodeCounterAtom);
	const preset = get(drawingPresetsStore.getActiveDrawingPreset);
	const id = v4();

	const drawnLine: DrawnLineNode = {
		id: id,
		parentId: null,
		type: 'drawnLine',
		name: `Drawn line ${nodeCounter.drawnLine}`,
		hidden: false,
		locked: false,
		x: 0,
		y: 0,
		scaleX: 1,
		scaleY: 1,
		rotation: 0,
		points: points,
		styles: { ...preset },
	};

	set(nodesStore.updateNodes, {
		nodes: previousNodes => placeNewNode(previousNodes, drawnLine, snapToPixel),
		historyDelay: 0,
	});
});
