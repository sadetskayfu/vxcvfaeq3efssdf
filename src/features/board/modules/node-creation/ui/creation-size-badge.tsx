import { useAtomValue } from 'jotai';
import { TextBadge } from '@/features/board/ui';
import { nodeCreationStore } from '../model';

export function CreationSizeBadge() {
	const creationRect = useAtomValue(nodeCreationStore.creationRectAtom);
	const isShapeCreation = useAtomValue(nodeCreationStore.isShapeCreationAtom);
	const isTextCreation = useAtomValue(nodeCreationStore.isTextCreationAtom);

	if (!creationRect || (!isShapeCreation && !isTextCreation)) {
		return null;
	}

	const x = Math.min(creationRect.x1, creationRect.x2);
	const y = Math.min(creationRect.y1, creationRect.y2);
	const width = Math.abs(creationRect.x2 - creationRect.x1);
	const height = Math.abs(creationRect.y2 - creationRect.y1);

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
