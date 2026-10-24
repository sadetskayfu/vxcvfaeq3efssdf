import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Shape as KonvaShape, Rect } from 'react-konva';
import { boardStore } from '@/features/board/model';
import { nodeCreationStore } from '@/features/board/modules/node-creation';
import { figureSceneFunc, getFigurePathBuilder } from '../figures';
import {
	NODE_PLACEHOLDER_FILL_COLOR,
	NODE_PLACEHOLDER_STROKE_COLOR,
	NODE_PLACEHOLDER_STROKE_WIDTH,
} from './constants';

export function FigurePlaceholder() {
	const creationRect = useAtomValue(nodeCreationStore.creationRectAtom);
	const subMode = useAtomValue(boardStore.figureCreationSubModeAtom);

	if (!creationRect) {
		return null;
	}

	const pathBuilder = getFigurePathBuilder(subMode);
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
				stroke={NODE_PLACEHOLDER_STROKE_COLOR}
				strokeWidth={NODE_PLACEHOLDER_STROKE_WIDTH}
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
						fillColor: NODE_PLACEHOLDER_FILL_COLOR,
					})
				}
				listening={false}
			/>
		</React.Fragment>
	);
}
