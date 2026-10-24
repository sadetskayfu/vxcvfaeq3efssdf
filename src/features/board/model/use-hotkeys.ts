import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { applyHotkey } from '@/shared/helpers';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { drawingStore } from '../modules/drawing';
import { historyStore } from '../modules/history';
import { nodeCustomizationStore } from '../modules/node-customization';
import { nodesStore } from '../modules/nodes';
import { HOTKEYS } from './hotkeys';
import { boardStore } from './store';

export function useHotkeys(paste: () => void) {
	const mode = useAtomValue(boardStore.modeAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);
	const undo = useSetAtom(historyStore.undo);
	const redo = useSetAtom(historyStore.redo);
	const deleteNodes = useSetAtom(nodesStore.deleteNodes);
	const copyNodes = useSetAtom(nodesStore.copyNodes);
	const copyStyles = useSetAtom(nodeCustomizationStore.copyStyles);
	const pasteStyles = useSetAtom(nodeCustomizationStore.pasteStyles);
	const drawingPresetIndexList = useAtomValue(drawingStore.drawingPresetsIndexListAtom);
	const selectDrawingPreset = useSetAtom(drawingStore.activeDrawingPresetIndexAtom);
	const setOpenedPopover = useSetAtom(boardStore.openedPopoverAtom);
	const isNodeDragging = useAtomValue(nodesStore.isNodesDraggingAtom);
	const isNodeTransformating = useAtomValue(nodesStore.isNodesTransformatingAtom);
	const setFigureCreationSubMode = useSetAtom(boardStore.figureCreationSubModeAtom)
	const [drawingSubMode, setDrawingSubMode] = useAtom(boardStore.drawingSubModeAtom)

	const handleHotkeys = useStableCallback((event: React.KeyboardEvent) => {
		if (event.repeat || isNodeDragging || isNodeTransformating) {
			return;
		}

		if (event.key === 'Escape') {
			event.stopPropagation();
			toggleMode('selection', false);
			setOpenedPopover(null);
		}

		applyHotkey(
			event,
			() => {
				toggleMode('selection');
				setOpenedPopover(null);
			},
			HOTKEYS['selection']
		);

		applyHotkey(
			event,
			() => {
				setOpenedPopover('frames');
				toggleMode('frame-creation', false)
			},
			HOTKEYS['frame-creation']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover('figures');
				setFigureCreationSubMode('rect')
				toggleMode('figure-creation', false);
			},
			HOTKEYS['rectangle-creation']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover('figures');
				setFigureCreationSubMode('ellipse')
				toggleMode('figure-creation', false);
			},
			HOTKEYS['ellipse-creation']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover(null);
				toggleMode('line-creation', false);
			},
			HOTKEYS['line-creation']
		);

		applyHotkey(
			event,
			() => {
				setOpenedPopover('drawing');
				setDrawingSubMode('pen')
				toggleMode('drawing', false);
			},
			HOTKEYS['pen']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover('drawing');
				setDrawingSubMode('eraser')
				toggleMode('drawing', false);
			},
			HOTKEYS['eraser']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover(null);
				toggleMode('text-creation', false);
			},
			HOTKEYS['text-creation']
		);

		applyHotkey(event, undo, HOTKEYS['undo']);
		applyHotkey(event, redo, HOTKEYS['redo']);
		applyHotkey(
			event,
			() => {
				copyNodes();
			},
			HOTKEYS['copy-nodes']
		);
		applyHotkey(
			event,
			() => {
				paste();
			},
			HOTKEYS['paste-nodes']
		);

		applyHotkey(event, deleteNodes, HOTKEYS['delete-nodes']);
		applyHotkey(event, copyStyles, HOTKEYS['copy-styles']);
		applyHotkey(event, pasteStyles, HOTKEYS['paste-styles']);

		if (mode === 'drawing' && drawingSubMode === 'pen') {
			drawingPresetIndexList.forEach(index => {
				applyHotkey(
					event,
					() => {
						selectDrawingPreset(index);
					},
					{ code: `Digit${index + 1}` }
				);
			});
		}
	});

	return { handleHotkeys };
}
