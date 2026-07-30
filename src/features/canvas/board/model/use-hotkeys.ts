import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { applyHotkey } from '@/shared/helpers';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { drawingStore } from '../../drawing';
import { historyStore } from '../../history';
import { nodesStore } from '../../nodes';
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
	const drawingPresetIndexList = useAtomValue(drawingStore.drawingPresetsIndexList);
	const selectDrawingPreset = useSetAtom(drawingStore.activeDrawingPresetIndex);
	const setOpenedPopover = useSetAtom(boardStore.openedPopoverAtom);
	const [isNodeDragging] = useAtom(nodesStore.isNodesDraggingAtom);
	const [isNodeTransformating] = useAtom(nodesStore.isNodesTransformatingAtom);

	const handleHotkeys = useStableCallback((event: React.KeyboardEvent) => {
		if (event.repeat || isNodeDragging || isNodeTransformating) {
			return;
		}

		if (event.key === 'Escape') {
			event.stopPropagation()
			toggleMode('selection', false);
			setOpenedPopover(null)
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
				setOpenedPopover('shapes');
				toggleMode('rectangle-creation', false);
			},
			HOTKEYS['rectangle-creation']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover('shapes');
				toggleMode('ellipse-creation', false);
			},
			HOTKEYS['ellipse-creation']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover('lines');
				toggleMode('line-creation', false);
			},
			HOTKEYS['line-creation']
		);

		applyHotkey(
			event,
			() => {
				setOpenedPopover('drawing');
				toggleMode('pen', false);
			},
			HOTKEYS['pen']
		);
		applyHotkey(
			event,
			() => {
				setOpenedPopover('drawing');
				toggleMode('eraser', false);
			},
			HOTKEYS['eraser']
		);

		applyHotkey(event, undo, HOTKEYS['undo']);
		applyHotkey(event, redo, HOTKEYS['redo']);
		applyHotkey(event, copyNodes, HOTKEYS['copy-nodes']);
		applyHotkey(event, pasteNodes, HOTKEYS['paste-nodes']);
		applyHotkey(event, deleteNodes, HOTKEYS['delete-nodes']);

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
