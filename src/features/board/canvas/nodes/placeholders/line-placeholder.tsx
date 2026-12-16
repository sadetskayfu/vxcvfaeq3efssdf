import { useAtomValue } from 'jotai';
import { Arrow } from 'react-konva';
import { nodeCreationStore } from '@/features/board/store/node-creation';
import { nodesStore } from '@/features/board/store/nodes';
import { stageStore } from '@/features/board/store/stage';
import { getNodeLineDash } from '../get-node-line-dash';

export function LinePlaceholder({
	fillColor,
	strokeColor,
}: {
	fillColor: string;
	strokeColor: string;
}) {
	const creationRect = useAtomValue(nodeCreationStore.creationRectAtom);
	const zoom = useAtomValue(stageStore.zoomAtom);
	const defaultLineStyles = useAtomValue(nodesStore.getDefaultNodeStylesByKey('line'));

	if (!creationRect) {
		return null;
	}

	const strokeWidth = Math.max(defaultLineStyles.strokeWidth * zoom, defaultLineStyles.strokeWidth);

	return (
		<Arrow
			points={[creationRect.x1, creationRect.y1, creationRect.x2, creationRect.y2]}
			stroke={strokeColor}
			fill={fillColor}
			strokeWidth={strokeWidth}
			lineJoin={defaultLineStyles.rounded ? 'round' : undefined}
			lineCap={defaultLineStyles.rounded ? 'round' : undefined}
			pointerAtBeginning={defaultLineStyles.startHead === 'arrow'}
			pointerAtEnding={defaultLineStyles.endHead === 'arrow'}
			dash={getNodeLineDash(defaultLineStyles.strokeStyle, strokeWidth, defaultLineStyles.rounded)}
			listening={false}
		/>
	);
}
