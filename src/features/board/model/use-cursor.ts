import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useBoardContext } from '../board-context';
import { createEraserCursorUrl } from '../helpers/create-eraser-cursor-url';
import { createFrameCursorUrl } from '../helpers/create-frame-cursor-url';
import { createHandCursorUrl } from '../helpers/create-hand-cursor-url';
import { createHandGrabCursorUrl } from '../helpers/create-hand-grab-cursor-url';
import { createPenCursorUrl } from '../helpers/create-pen-cursor-url';
import { createPlusCursorUrl } from '../helpers/create-plus-cursor-url';
import { createTextCursorUrl } from '../helpers/create-text-cursor-url';
import { isFrameMode } from '../helpers/is-frame-mode';
import { backgroundStore } from '../modules/background';
import { boardStore } from './store';

export function useCursor() {
	const mode = useAtomValue(boardStore.modeAtom);
	const isBackgrounsDragging = useAtomValue(backgroundStore.isBackgroundDraggingAtom);

	const { stageRef } = useBoardContext();

	React.useEffect(() => {
		if (!stageRef.current) {
			return;
		}

		const container = stageRef.current.container();

		if (isBackgrounsDragging || mode !== 'selection') {
			if (isBackgrounsDragging) {
				container.style.cursor = `url(${createHandGrabCursorUrl()}) 12 12, auto`;
			} else if (mode === 'idle') {
				container.style.cursor = `url(${createHandCursorUrl()}) 12 12, auto`;
			} else if (mode === 'pen') {
				container.style.cursor = `url(${createPenCursorUrl()}) 2 30, auto`;
			} else if (mode === 'eraser' || mode === 'precision-eraser') {
				container.style.cursor = `url(${createEraserCursorUrl()}) 2 30, auto`;
			} else if (isFrameMode(mode)) {
				container.style.cursor = `url(${createFrameCursorUrl()}) 12 12, auto`;
			} else if (mode === 'text') {
				container.style.cursor = `url(${createTextCursorUrl()}) 12 12, auto`;
			} else {
				container.style.cursor = `url(${createPlusCursorUrl()}) 12 12, auto`;
			}
		} else {
			container.style.cursor = '';
		}

		return () => {
			container.style.cursor = '';
		};
	}, [mode, isBackgrounsDragging]);
}
