import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useTheme } from '@/shared/lib/theme';
import { COLORS } from '@/shared/tokens/colors';
import { useBoardContext } from '../board-context';
import { boardStore } from '../store/board';
import { drawingStore } from '../store/drawing';
import { useCursorSvgDataUrls } from './use-cursor-svg-data-urls';
import { stageStore } from '../store/stage';

export function useBoardCursor() {
	const boardMode = useAtomValue(boardStore.boardModeAtom);
	const drawingMode = useAtomValue(drawingStore.drawingModeAtom);
	const isStageDragging = useAtomValue(stageStore.isStageDraggingAtom);

	const { theme } = useTheme();
	const { stageRef } = useBoardContext();

	const cursorDataUrls = useCursorSvgDataUrls({
		width: 24,
		height: 24,
		fill: theme === 'dark' ? COLORS['neutral-800'] : COLORS['white'],
		stroke: theme === 'dark' ? COLORS['white'] : COLORS['neutral-950'],
	});

	React.useEffect(() => {
		if (!stageRef.current) {
			return;
		}

		const container = stageRef.current.container();

		if (isStageDragging || boardMode !== 'selection') {
			if (isStageDragging) {
				container.style.cursor = `url(${cursorDataUrls['hand-grab']}) 12 12, auto`;
			} else if (boardMode === 'idle') {
				container.style.cursor = `url(${cursorDataUrls.hand}) 12 12, auto`;
			} else if (boardMode === 'drawing' && drawingMode === 'pen') {
				container.style.cursor = `url(${cursorDataUrls.pen}) 2 30, auto`;
			} else if (
				boardMode === 'drawing' &&
				(drawingMode === 'eraser' || drawingMode === 'precision-eraser')
			) {
				container.style.cursor = `url(${cursorDataUrls.eraser}) 2 30, auto`;
			} else if (boardMode === 'frame-creation') {
				container.style.cursor = `url(${cursorDataUrls.frame}) 12 12, auto`;
			} else if (boardMode === 'text-creation') {
				container.style.cursor = `url(${cursorDataUrls.text}) 12 12, auto`;
			} else {
				container.style.cursor = `url(${cursorDataUrls.plus}) 12 12, auto`;
			}
		} else {
			container.style.cursor = '';
		}

		return () => {
			container.style.cursor = '';
		};
	}, [boardMode, drawingMode, isStageDragging, cursorDataUrls]);
}
