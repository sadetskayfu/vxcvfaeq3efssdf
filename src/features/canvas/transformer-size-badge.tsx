import { useAtom } from 'jotai';
import { useCanvasContext } from './canvas-context';
import { nodesStore } from './nodes';
import { TextBadge } from './text-badge';

export function TransformerSizeBadge() {
	const [isNodesTransformating] = useAtom(nodesStore.isNodesTransformatingAtom);
	const [clientTransformerRect] = useAtom(nodesStore.transformerRectAtom);
	const [nodesSize] = useAtom(nodesStore.transformativeNodesSizeAtom);

	const { getAbsoluteRect } = useCanvasContext();

	if (!isNodesTransformating || !clientTransformerRect || !nodesSize) {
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
