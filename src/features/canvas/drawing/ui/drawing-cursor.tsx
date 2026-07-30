import { useAtomValue } from 'jotai';
import { useCursorPosition } from '@/shared/lib/cursor-position';
import { backgroundStore } from '../../background';
import { boardStore } from '../../board';
import { EraserCursor } from './eraser-cursor';
import { PenCursor } from './pen-cursor';

export function DrawingCursor() {
	const mode = useAtomValue(boardStore.modeAtom);
	const isBackgroundDragging = useAtomValue(backgroundStore.isBackgroundDraggingAtom);
	const { isVisibleCursor } = useCursorPosition();

	if (!isVisibleCursor || isBackgroundDragging) {
		return null;
	}

	if (mode === 'pen') {
		return <PenCursor />;
	}
	if (mode === 'precision-eraser') {
		return <EraserCursor />;
	}

	return null;
}
