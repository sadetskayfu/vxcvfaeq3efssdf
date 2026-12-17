import { useAtomValue } from 'jotai';
import { Rect } from 'react-konva';
import { nodeCreationStore } from '@/features/board/store/node-creation';
import { TOKENS } from '@/shared/tokens';

export function TextPlaceholder({
	fillColor,
	strokeColor,
}: {
	fillColor: string;
	strokeColor: string;
}) {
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
			stroke={strokeColor}
			fill={fillColor}
			strokeWidth={TOKENS.StrokeWidth.Base}
			strokeScaleEnabled={false}
			listening={false}
		/>
	);
}
