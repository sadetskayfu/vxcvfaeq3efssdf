import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useTheme } from '@/shared/lib/theme';
import { TOKENS } from '@/shared/tokens';
import { useBoardContext } from '../board-context';
import { boardStore } from '../store/board';
import { drawingStore } from '../store/drawing';
import { stageStore } from '../store/stage';
import { useCursorSvgDataUrls } from './use-cursor-svg-data-urls';

export function useBoardCursor() {
	const boardMode = useAtomValue(boardStore.boardModeAtom);
	const drawingMode = useAtomValue(drawingStore.drawingModeAtom);
	const isStageDragging = useAtomValue(stageStore.isStageDraggingAtom);

	const { theme } = useTheme();
	const { stageRef } = useBoardContext();

	const cursorDataUrls = useCursorSvgDataUrls({
		width: 24,
		height: 24,
		fill: theme === 'dark' ? TOKENS.Colors.Neutral_950 : TOKENS.Colors.White,
		stroke: theme === 'dark' ? TOKENS.Colors.White : TOKENS.Colors.Neutral_950,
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
