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

/**
 * Новый штрих ручки из сырых точек указателя в МИРОВЫХ координатах (`pressure` — давление пера или
 * `null` у мыши). Стиль — из активного пресета. Замыкающая точка не добавляется: замкнутость —
 * стиль (`closed`), её дорисовывает рендер.
 * Узел встаёт в левый верхний угол габарита, точки хранятся относительно него.
 * Выделение не меняется: штрихи рисуют один за другим.
 */
export const createDrawnLine = atom(
	null,
	(get, set, rawPoints: readonly (Point & { pressure: number | null })[]) => {
		if (rawPoints.length === 0) {
			return;
		}

		const nodeCounter = get(nodeCounterAtom);
		const preset = get(drawingPresetsStore.getActiveDrawingPreset);

		const points = rawPoints;

		const hasPenPressure = points.some(point => point.pressure !== null);
		const pressure = !preset.pressure ? 'constant' : hasPenPressure ? 'pen' : 'simulated';

		let originX = Infinity;
		let originY = Infinity;

		points.forEach(point => {
			originX = Math.min(originX, point.x);
			originY = Math.min(originY, point.y);
		});

		const drawnLine: DrawnLineNode = {
			id: v4(),
			parentId: null,
			type: 'drawnLine',
			name: `Drawn line ${nodeCounter.drawnLine}`,
			hidden: false,
			locked: false,
			x: originX,
			y: originY,
			rotation: 0,
			scaleX: 1,
			scaleY: 1,
			points: points.map(point => ({ x: point.x - originX, y: point.y - originY })),
			pressure,
			pressures: pressure === 'pen' ? points.map(point => point.pressure ?? 0.5) : [],
			styles: {
				fillColor: preset.fillColor,
				strokeColor: preset.strokeColor,
				strokeSize: preset.strokeSize,
				strokeWidth: preset.strokeWidth,
				closed: preset.closed,
				opacity: preset.opacity,
			},
		};

		set(nodesStore.updateNodes, {
			// без округления до пикселя: оно бы сдвинуло штрих относительно того, где его нарисовали
			nodes: previousNodes => placeNewNode(previousNodes, drawnLine, false),
			historyDelay: 0,
		});
		set(increaseNodeCounter, 'drawnLine');
	}
);
