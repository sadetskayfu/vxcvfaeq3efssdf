import { useAtomValue } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { TextBadge } from '@/features/board/ui';
import { nodeCreationStore } from '../model';

export function NodeCreationSizeBadge() {
	const creationRect = useAtomValue(nodeCreationStore.creationRectAtom);
	const isFigureCreationFromRect = useAtomValue(nodeCreationStore.isFigureCreationFromRectAtom);
	const isTextCreationFromRect = useAtomValue(nodeCreationStore.isTextCreationFromRectAtom);

	const { invertPointToStage } = useBoardContext();

	if (!creationRect || (!isFigureCreationFromRect && !isTextCreationFromRect)) {
		return null;
	}

	const startPoint = invertPointToStage({ x: creationRect.x1, y: creationRect.y1 });
	const endPoint = invertPointToStage({ x: creationRect.x2, y: creationRect.y2 });

	const x = Math.min(startPoint.x, endPoint.x);
	const y = Math.min(startPoint.y, endPoint.y);
	const width = Math.abs(endPoint.x - startPoint.x);
	const height = Math.abs(endPoint.y - startPoint.y);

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
