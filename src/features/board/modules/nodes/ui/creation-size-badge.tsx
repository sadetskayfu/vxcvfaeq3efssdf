import { useAtomValue } from 'jotai';
import { isShapeMode } from '@/features/board/helpers/is-shape-mode';
import { boardStore } from '@/features/board/model';
import { TextBadge } from '@/features/board/ui';
import { nodesStore } from '../model';

export function CreationSizeBadge() {
	const mode = useAtomValue(boardStore.modeAtom);
	const selectionRect = useAtomValue(nodesStore.selectionRectAtom);
	const isCreatingFromSelection = useAtomValue(nodesStore.isCreatingFromSelectionAtom);

	if (!isCreatingFromSelection || !selectionRect || !isShapeMode(mode)) {
		return null;
	}

	const x = Math.min(selectionRect.x1, selectionRect.x2);
	const y = Math.min(selectionRect.y1, selectionRect.y2);
	const width = Math.abs(selectionRect.x2 - selectionRect.x1);
	const height = Math.abs(selectionRect.y2 - selectionRect.y1);

	return (
		<TextBadge
			text={`${Math.round(width)} x ${Math.round(height)}`}
			x={x + width / 2}
			y={y + height}
			offsetX={(textWidth, textPadding) => (textWidth + textPadding) / 2}
			offsetY={-5}
			dependency={[width, height]}
		/>
	);
}
