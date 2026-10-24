import { useAtomValue } from 'jotai';
import { Rect } from 'react-konva';
import { nodeCreationStore } from '@/features/board/modules/node-creation';
import { NODE_PLACEHOLDER_STROKE_COLOR, NODE_PLACEHOLDER_STROKE_WIDTH } from './constants';

export function TextPlaceholder() {
	const creationRect = useAtomValue(nodeCreationStore.creationRectAtom);

	if (!creationRect) {
		return null;
	}

	const x = Math.min(creationRect.x1, creationRect.x2);
	const y = Math.min(creationRect.y1, creationRect.y2);
	const width = Math.abs(creationRect.x2 - creationRect.x1);
	const height = Math.abs(creationRect.y2 - creationRect.y1);

	return (
		<Rect
			x={x}
			y={y}
			width={width}
			height={height}
			stroke={NODE_PLACEHOLDER_STROKE_COLOR}
			strokeWidth={NODE_PLACEHOLDER_STROKE_WIDTH}
			strokeScaleEnabled={false}
			listening={false}
		/>
	);
}
