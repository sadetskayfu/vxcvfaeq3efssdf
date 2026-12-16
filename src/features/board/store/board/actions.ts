import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { boardStore } from '.';
import { BoardSettingsSchema } from '../../model/board';
import { ColorsArraySchema } from '../../model/color';
import { DrawingPresetArraySchema } from '../../model/drawing-presets';
import { DefaultNodeStylesSchema, NodeCounterSchema, NodesArraySchema } from '../../model/nodes';
import { StageSchema } from '../../model/stage';
import { colorPresetsStore } from '../color-presets';
import { drawingPresetsStore } from '../drawing-presets';
import { historyStore } from '../history';
import { nodeCreationStore } from '../node-creation';
import { nodesStore } from '../nodes';
import { stageStore } from '../stage';
import { boardModeAtom, boardSettingsAtom } from './state';
import type { BoardMode, BoardSettings } from '../../model/board';

export const toggleBoardMode = atom(
	null,
	(get, set, mode: BoardMode, toggled: boolean = false, clearSelection: boolean = true) => {
		const currentMode = get(boardModeAtom);

		if (clearSelection) {
			set(nodesStore.clearSelectedNodes);
		}

		if (toggled && currentMode === mode) {
			set(boardModeAtom, mode === 'selection' ? 'idle' : 'selection');
		} else {
			set(boardModeAtom, mode);
		}
	}
);

export const setBoardSettings = atom(null, (get, set, settings: Partial<BoardSettings>) => {
	const currentSettings = get(boardSettingsAtom);

	const newSettings = { ...currentSettings, ...settings };

	if (isEqual(currentSettings, newSettings)) {
		return;
	}

	set(boardSettingsAtom, newSettings);
	myLocalStorage.setItem({ item: newSettings, key: myLocalStorage.keys.BoardSettings });
});

export const resetBoard = atom(null, (_, set) => {
	set(colorPresetsStore.colorPresetsAtom, colorPresetsStore.DEFAULT_COLOR_PRESETS);
	set(drawingPresetsStore.drawingPresetsAtom, drawingPresetsStore.DEFAULT_DRAWING_PRESETS);
	set(nodesStore.defaultNodeStylesAtom, nodesStore.DEFAULT_NODE_STYLES);
	set(nodeCreationStore.nodeCounterAtom, nodeCreationStore.DEFAULT_NODE_COUNTER);
	set(stageStore.zoomAtom, stageStore.DEFAULT_ZOOM);
	set(stageStore.stagePositionAtom, stageStore.DEFAULT_STAGE_POSITION);
	set(boardStore.boardModeAtom, 'selection');
	set(nodesStore.clearSelectedNodes);
	set(nodesStore.nodesAtom, []);
	set(historyStore.historyAtom, [[]]);
	set(historyStore.historyIndexAtom, 0);
});

export const initBoard = atom(null, (_, set, boardId: string, applyToId?: string) => {
	const nodes =
		myLocalStorage.getItem({
			key: myLocalStorage.getKey([myLocalStorage.keys.Nodes, boardId]),
			zodSchema: NodesArraySchema,
		}) ?? [];
	const defaultStyles =
		myLocalStorage.getItem({
			key: myLocalStorage.getKey([myLocalStorage.keys.DefaultNodeStyles, boardId]),
			zodSchema: DefaultNodeStylesSchema,
		}) ?? nodesStore.DEFAULT_NODE_STYLES;
	const drawingPresets =
		myLocalStorage.getItem({
			key: myLocalStorage.getKey([myLocalStorage.keys.DrawingPresets, boardId]),
			zodSchema: DrawingPresetArraySchema,
		}) ?? drawingPresetsStore.DEFAULT_DRAWING_PRESETS;
	const colorPresets =
		myLocalStorage.getItem({
			key: myLocalStorage.getKey([myLocalStorage.keys.ColorPresets, boardId]),
			zodSchema: ColorsArraySchema,
		}) ?? colorPresetsStore.DEFAULT_COLOR_PRESETS;
	const boardSettings = myLocalStorage.getItem({
		key: myLocalStorage.keys.BoardSettings,
		zodSchema: BoardSettingsSchema,
	});
	const nodeCounter =
		myLocalStorage.getItem({
			key: myLocalStorage.getKey([myLocalStorage.keys.NodeCounter, boardId]),
			zodSchema: NodeCounterSchema,
		}) ?? nodeCreationStore.DEFAULT_NODE_COUNTER;
	const stage = myLocalStorage.getItem({
		key: myLocalStorage.getKey([myLocalStorage.keys.Stage, boardId]),
		zodSchema: StageSchema,
	}) ?? { zoom: stageStore.DEFAULT_ZOOM, position: stageStore.DEFAULT_STAGE_POSITION };

	if (colorPresets) {
		set(colorPresetsStore.colorPresetsAtom, colorPresets);

		if (applyToId) {
			myLocalStorage.setItem({
				key: myLocalStorage.getKey([myLocalStorage.keys.ColorPresets, applyToId]),
				item: colorPresets,
				delay: 0,
			});
		}
	}
	if (drawingPresets) {
		set(drawingPresetsStore.drawingPresetsAtom, drawingPresets);

		if (applyToId) {
			myLocalStorage.setItem({
				key: myLocalStorage.getKey([myLocalStorage.keys.DrawingPresets, applyToId]),
				item: drawingPresets,
				delay: 0,
			});
		}
	}
	if (defaultStyles) {
		set(nodesStore.defaultNodeStylesAtom, defaultStyles);

		if (applyToId) {
			myLocalStorage.setItem({
				key: myLocalStorage.getKey([myLocalStorage.keys.DefaultNodeStyles, applyToId]),
				item: defaultStyles,
				delay: 0,
			});
		}
	}
	if (nodeCounter) {
		set(nodeCreationStore.nodeCounterAtom, nodeCounter);

		if (applyToId) {
			myLocalStorage.setItem({
				key: myLocalStorage.getKey([myLocalStorage.keys.NodeCounter, applyToId]),
				item: nodeCounter,
				delay: 0,
			});
		}
	}
	if (boardSettings) {
		set(boardStore.boardSettingsAtom, boardSettings);

		if (applyToId) {
			myLocalStorage.setItem({
				key: myLocalStorage.getKey([myLocalStorage.keys.BoardSettings, applyToId]),
				item: boardSettings,
				delay: 0,
			});
		}
	}
	if (stage) {
		set(stageStore.zoomAtom, stage.zoom);
		set(stageStore.stagePositionAtom, stage.position);

		if (applyToId) {
			myLocalStorage.setItem({
				key: myLocalStorage.getKey([myLocalStorage.keys.Stage, applyToId]),
				item: stage,
				delay: 0,
			});
		}
	}

	if (applyToId) {
		myLocalStorage.setItem({
			key: myLocalStorage.getKey([myLocalStorage.keys.Nodes, applyToId]),
			item: nodes,
			delay: 0,
		});
	}

	set(nodesStore.nodesAtom, nodes);
	set(boardStore.boardModeAtom, 'selection');
	set(nodesStore.clearSelectedNodes);
	set(historyStore.historyAtom, [nodes]);
	set(historyStore.historyIndexAtom, 0);
});
