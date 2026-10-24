import { useAtomValue } from 'jotai';
import { boardStore } from '@/features/board/model';
import { useCursorPosition } from '@/shared/lib/cursor-position';
import { EraserCursor } from './eraser-cursor';
import { PenCursor } from './pen-cursor';
import { panStore } from '../../pan';

export function DrawingCursor() {
	const mode = useAtomValue(boardStore.modeAtom);
	const subMode = useAtomValue(boardStore.drawingSubModeAtom)
	const isStageDragging = useAtomValue(panStore.isStageDraggingAtom);
	const { isVisibleCursor } = useCursorPosition();

	if (mode !== 'drawing' || !isVisibleCursor || isStageDragging) {
		return null;
	}

	if (subMode=== 'pen') {
		return <PenCursor />;
	}
	if (subMode === 'precision-eraser') {
		return <EraserCursor />;
	}

	return null;
}
