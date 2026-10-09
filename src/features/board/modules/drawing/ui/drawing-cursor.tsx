import { useAtomValue } from 'jotai';
import { boardStore } from '@/features/board/model';
import { useCursorPosition } from '@/shared/lib/cursor-position';
import { EraserCursor } from './eraser-cursor';
import { PenCursor } from './pen-cursor';
import { panStore } from '../../pan';

export function DrawingCursor() {
	const mode = useAtomValue(boardStore.modeAtom);
	const isStageDragging = useAtomValue(panStore.isStageDraggingAtom);
	const { isVisibleCursor } = useCursorPosition();

	if (!isVisibleCursor || isStageDragging) {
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
