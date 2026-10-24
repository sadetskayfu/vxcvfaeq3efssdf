import { useAtomValue } from 'jotai';
import { Arrow } from 'react-konva';
import { nodeCreationStore } from '@/features/board/modules/node-creation';
import { nodeCustomizationStore } from '@/features/board/modules/node-customization';
import { zoomStore } from '@/features/board/modules/zoom';
import { getLineDash } from '../../../helpers';
import { NODE_PLACEHOLDER_FILL_COLOR, NODE_PLACEHOLDER_STROKE_COLOR } from './constants';

export function LinePlaceholder() {
	const creationRect = useAtomValue(nodeCreationStore.creationRectAtom);
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const defaultLineStyles = useAtomValue(nodeCustomizationStore.defaultLineStylesAtom);

	if (!creationRect) {
		return null;
	}

	const strokeWidth = Math.max(defaultLineStyles.strokeWidth * zoom, defaultLineStyles.strokeWidth);

	return (
		<Arrow
			points={[creationRect.x1, creationRect.y1, creationRect.x2, creationRect.y2]}
			stroke={NODE_PLACEHOLDER_STROKE_COLOR}
			fill={NODE_PLACEHOLDER_FILL_COLOR}
			strokeWidth={strokeWidth}
			lineJoin={defaultLineStyles.rounded ? 'round' : undefined}
			lineCap={defaultLineStyles.rounded ? 'round' : undefined}
			pointerAtBeginning={defaultLineStyles.startHead === 'arrow'}
			pointerAtEnding={defaultLineStyles.endHead === 'arrow'}
			dash={getLineDash(defaultLineStyles.strokeStyle, strokeWidth, defaultLineStyles.rounded)}
			listening={false}
		/>
	);
}
