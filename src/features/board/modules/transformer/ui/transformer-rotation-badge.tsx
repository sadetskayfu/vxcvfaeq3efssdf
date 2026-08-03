import { useAtomValue } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { TextBadge } from '@/features/board/ui';
import { transformerStore } from '../model';

export function TransformerRotationBadge() {
	const clientTransformerRect = useAtomValue(transformerStore.transformerRectAtom);
	const rotation = useAtomValue(transformerStore.transformerRotationAtom);

	const { getAbsoluteRect } = useBoardContext();

	if (!clientTransformerRect || rotation === null) {
		return null;
	}

	const transformerRect = getAbsoluteRect(clientTransformerRect);

	return (
		<TextBadge
			text={rotation}
			x={transformerRect.x + transformerRect.width / 2}
			y={transformerRect.y + transformerRect.height}
			offsetX={(textWidth, textPadding) => (textWidth + textPadding) / 2}
			offsetY={-15}
			dependency={[rotation]}
            paddingX={20}
		/>
	);
}
