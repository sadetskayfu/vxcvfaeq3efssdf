import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Arrow, Line } from 'react-konva';
import { boardStore } from '@/features/board/model';
import { backgroundStore } from '../../background';
import { nodeCustomizationStore } from '../../node-customization';
import { nodeCreationStore } from '../model';
import type { ArrowConfig } from 'konva/lib/shapes/Arrow';
import type { LineConfig } from 'konva/lib/shapes/Line';

export const CreationLine = React.memo(function CreationLine() {
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const mode = useAtomValue(boardStore.modeAtom);
	const creationRect = useAtomValue(nodeCreationStore.creationRectAtom);
	const isLineCreation = useAtomValue(nodeCreationStore.isLineCreationAtom);
	const defaultLineStyles = useAtomValue(nodeCustomizationStore.defaultLineStylesAtom);

	if (!creationRect || !isLineCreation) {
		return null;
	}

	const props: LineConfig & ArrowConfig = {
		points: [creationRect.x1, creationRect.y1, creationRect.x2, creationRect.y2],
		stroke: 'white',
		fill: 'white',
		lineCap: 'round',
		lineJoin: 'round',
		strokeWidth:
			defaultLineStyles.strokeWidth * zoom < 2 ? 2 / zoom : defaultLineStyles.strokeWidth,
	};

	switch (mode) {
		case 'line':
			return <Line {...props} />;
		case 'arrow':
			return <Arrow {...props} />;
		default:
			return null;
	}
});
