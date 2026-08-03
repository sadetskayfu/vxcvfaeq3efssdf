import { useAtomValue } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { TextBadge } from '@/features/board/ui';
import { transformerStore } from '../model';

export function TransformerSizeBadge() {
	const clientTransformerRect = useAtomValue(transformerStore.transformerRectAtom);
	const nodesSize = useAtomValue(transformerStore.transformerNodesSizeAtom);

	const { getAbsoluteRect } = useBoardContext();

	if (!clientTransformerRect || !nodesSize) {
		return null;
	}

	const transformerRect = getAbsoluteRect(clientTransformerRect);

	return (
		<TextBadge
			text={`${nodesSize.width} x ${nodesSize.height}`}
			x={transformerRect.x + transformerRect.width / 2}
			y={transformerRect.y + transformerRect.height}
			offsetX={(textWidth, textPadding) => (textWidth + textPadding) / 2}
			offsetY={-15}
			dependency={[nodesSize.width, nodesSize.height]}
		/>
	);
}
