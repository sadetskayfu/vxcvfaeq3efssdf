import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Shape as KonvaShape, Rect } from 'react-konva';
import { nodeCreationStore } from '@/features/board/store/node-creation';
import { BOARD_TOKENS } from '@/features/board/tokens';
import { figureSceneFunc, getFigurePathBuilder } from '../figures';

export function FigurePlaceholder({
	fillColor,
	strokeColor,
}: {
	fillColor: string;
	strokeColor: string;
}) {
	const creationRect = useAtomValue(nodeCreationStore.creationRectAtom);
	const figureType = useAtomValue(nodeCreationStore.creationFigureTypeAtom);

	if (!creationRect) {
		return null;
	}

	const pathBuilder = getFigurePathBuilder(figureType);
	const x = Math.min(creationRect.x1, creationRect.x2);
	const y = Math.min(creationRect.y1, creationRect.y2);
	const width = Math.abs(creationRect.x2 - creationRect.x1);
	const height = Math.abs(creationRect.y2 - creationRect.y1);

	return (
		<React.Fragment>
			<Rect
				x={x}
				y={y}
				width={width}
				height={height}
				stroke={strokeColor}
				strokeWidth={BOARD_TOKENS.CreationNodePlaceholder.StrokeWidth}
				strokeScaleEnabled={false}
				listening={false}
			/>
			<KonvaShape
				x={x}
				y={y}
				width={width}
				height={height}
				sceneFunc={(context, shape) =>
					figureSceneFunc(context, shape, pathBuilder, {
						fillColor,
					})
				}
				listening={false}
			/>
		</React.Fragment>
	);
}
