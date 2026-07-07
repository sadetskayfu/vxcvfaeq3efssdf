import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { hotkey } from '@/shared/helpers';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { boardStore } from '../model/board';
import { historyStore } from '../model/history';
import { nodeDraggingStore } from '../model/node-dragging';
import { nodeManagerStore } from '../model/node-manager';
import { HOTKEYS } from './hotkeys';

export function useHotkeys() {
	const [isNodeDragging] = useAtom(nodeDraggingStore.isNodesDraggingAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);
	const undo = useSetAtom(historyStore.undo);
	const redo = useSetAtom(historyStore.redo);
	const deleteNodes = useSetAtom(nodeManagerStore.deleteNodes);
	const copyNodes = useSetAtom(nodeManagerStore.copyNodes);
	const pasteNodes = useSetAtom(nodeManagerStore.pasteNodes);
	const [linesPopoverOpen, setLinesPopoverOpen] = useAtom(boardStore.linesPopoverOpen);
	const [shapesPopoverOpen, setShapesPopoverOpen] = useAtom(boardStore.shapesPopoverOpen);

	const handleHotkeys = useStableCallback((event: KeyboardEvent) => {
		if (isNodeDragging) {
			return;
		}

		if (event.key === 'Escape') {
			toggleMode('selection', false);
		}

		if (event.code === 'KeyS') {
			toggleMode('selection');
		}

		hotkey(
			event,
			() => {
				setShapesPopoverOpen(true);
                toggleMode('rectangle-creation', false)

				setLinesPopoverOpen(false);
			},
			HOTKEYS['shapes']
		);
		hotkey(
			event,
			() => {
				setLinesPopoverOpen(true);
                toggleMode('line-creation', false)

				setShapesPopoverOpen(false);
			},
			HOTKEYS['lines']
		);
		hotkey(event, undo, HOTKEYS['undo']);
		hotkey(event, redo, HOTKEYS['redo']);
		hotkey(event, copyNodes, HOTKEYS['copy-nodes']);
		hotkey(event, pasteNodes, HOTKEYS['paste-nodes']);
		hotkey(event, deleteNodes, HOTKEYS['delete-nodes']);

		if (shapesPopoverOpen) {
			hotkey(event, () => toggleMode('rectangle-creation', false), HOTKEYS['rectangle-creation']);
			hotkey(event, () => toggleMode('ellipse-creation', false), HOTKEYS['ellipse-creation']);
		}

		if (linesPopoverOpen) {
			hotkey(event, () => toggleMode('line-creation', false), HOTKEYS['line-creation']);
			hotkey(event, () => toggleMode('arrow-creation', false), HOTKEYS['arrow-creation']);
		}
	});

	React.useEffect(() => {
		document.addEventListener('keydown', handleHotkeys);

		return () => {
			document.removeEventListener('keydown', handleHotkeys);
		};
	}, [handleHotkeys]);
}
