import * as React from 'react';
import { useSetAtom, useStore } from 'jotai';
import { applyShortcut } from '@/shared/lib/shortcuts';
import { isTextInputTarget } from '@/shared/utils';
import { BOARD_SHORTCUTS } from '../../board-shortcuts';
import { drawingStore } from '../../store/drawing';
import { nodesStore } from '../../store/nodes';

/** Q — ручка, E — ластик; повторное нажатие возвращает к выделению. */
export function useDrawingHotkeys() {
	const store = useStore();
	const selectDrawingTool = useSetAtom(drawingStore.selectDrawingTool);

	React.useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (
				event.repeat ||
				event.ctrlKey ||
				event.metaKey ||
				event.altKey ||
				isTextInputTarget(event.target) ||
				store.get(nodesStore.editableNodeAtom) !== null
			) {
				return;
			}

			applyShortcut(event, () => selectDrawingTool('pen', true), BOARD_SHORTCUTS.pen);
			applyShortcut(event, () => selectDrawingTool('eraser', true), BOARD_SHORTCUTS.eraser);
		};

		document.addEventListener('keydown', handleKeyDown);

		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [store, selectDrawingTool]);
}
