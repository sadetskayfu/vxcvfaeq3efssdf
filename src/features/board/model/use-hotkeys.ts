import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { applyHotkey } from '@/shared/helpers';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { drawingStore } from '../modules/drawing';
import { historyStore } from '../modules/history';
import { nodeCustomizationStore } from '../modules/node-customization';
import { nodesStore } from '../modules/nodes';
import { HOTKEYS } from './hotkeys';
import { boardStore } from './store';

export function useHotkeys() {
	const mode = useAtomValue(boardStore.modeAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);
	const undo = useSetAtom(historyStore.undo);
	const redo = useSetAtom(historyStore.redo);
	const deleteNodes = useSetAtom(nodesStore.deleteNodes);
	const copyNodes = useSetAtom(nodesStore.copyNodes);
	const pasteNodes = useSetAtom(nodesStore.pasteNodes);
	const copyStyles = useSetAtom(nodeCustomizationStore.copyStyles);
	const pasteStyles = useSetAtom(nodeCustomizationStore.pasteStyles);
	const drawingPresetIndexList = useAtomValue(drawingStore.drawingPresetsIndexListAtom);
	const selectDrawingPreset = useSetAtom(drawingStore.activeDrawingPresetIndexAtom);
	const setOpenedPopover = useSetAtom(boardStore.openedPopoverAtom);
	const setIsOpenContextMenu = useSetAtom(boardStore.isOpenContextMenuAtom);
	const isNodeDragging = useAtomValue(nodesStore.isNodesDraggingAtom);
	const isNodeTransformating = useAtomValue(nodesStore.isNodesTransformatingAtom);

	const handleHotkeys = useStableCallback((event: React.KeyboardEvent) => {
		if (event.repeat || isNodeDragging || isNodeTransformating) {
			return;
		}

		if (event.key === 'Escape') {
			event.stopPropagation();
			toggleMode('selection', false);
			setOpenedPopover(null);
			setIsOpenContextMenu(false);
		}

		applyHotkey(
			event,
			() => {
				toggleMode('selection');
				setOpenedPopover(null);
				setIsOpenContextMenu(false);
			},
			HOTKEYS['selection']
		);

		applyHotkey(
			event,
			() => {
				setOpenedPopover('shapes');
				setIsOpenContextMenu(false);
				toggleMode('rectangle', false);
			},
			HOTKEYS['rectangle-creation']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover('shapes');
				setIsOpenContextMenu(false);
				toggleMode('ellipse', false);
			},
			HOTKEYS['ellipse-creation']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover('lines');
				setIsOpenContextMenu(false);
				toggleMode('line', false);
			},
			HOTKEYS['line-creation']
		);

		applyHotkey(
			event,
			() => {
				setOpenedPopover('drawing');
				setIsOpenContextMenu(false);
				toggleMode('pen', false);
			},
			HOTKEYS['pen']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover('drawing');
				setIsOpenContextMenu(false);
				toggleMode('eraser', false);
			},
			HOTKEYS['eraser']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover(null);
				setIsOpenContextMenu(false);
				toggleMode('text', false);
			},
			HOTKEYS['text-creation']
		);

		applyHotkey(event, undo, HOTKEYS['undo']);
		applyHotkey(event, redo, HOTKEYS['redo']);
		applyHotkey(event, copyNodes, HOTKEYS['copy-nodes']);
		applyHotkey(event, pasteNodes, HOTKEYS['paste-nodes']);
		applyHotkey(event, deleteNodes, HOTKEYS['delete-nodes']);
		applyHotkey(event, copyStyles, HOTKEYS['copy-styles']);
		applyHotkey(event, pasteStyles, HOTKEYS['paste-styles']);

		if (mode === 'pen') {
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
