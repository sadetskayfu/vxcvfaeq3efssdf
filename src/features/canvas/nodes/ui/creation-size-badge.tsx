import { useAtom } from 'jotai';
import { boardStore } from '../../board';
import { isShapeCreation } from '../../helpers/is-shape-creation';
import { TextBadge } from '../../text-badge';
import { nodesStore } from '../model';

export function CreationSizeBadge() {
	const [mode] = useAtom(boardStore.modeAtom);
	const [selectionRect] = useAtom(nodesStore.selectionRectAtom);
	const [isCreatingFromSelection] = useAtom(nodesStore.isCreatingFromSelectionAtom);

	if (!isCreatingFromSelection || !selectionRect || !isShapeCreation(mode)) {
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
