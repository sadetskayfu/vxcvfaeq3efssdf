import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Ellipse, Rect } from 'react-konva';
import { boardStore } from '@/features/board/model';
import { nodeCreationStore } from '../model';
import type { ShapeConfig } from 'konva/lib/Shape';

export const CreationShape = React.memo(function CreationShape() {
	const mode = useAtomValue(boardStore.modeAtom);
	const creationRect = useAtomValue(nodeCreationStore.creationRectAtom);
	const isShapeCreation = useAtomValue(nodeCreationStore.isShapeCreationAtom);
    const isTextCreation = useAtomValue(nodeCreationStore.isTextCreationAtom)

	if (!creationRect || (!isShapeCreation && !isTextCreation)) {
		return null;
	}

	const x = Math.min(creationRect.x1, creationRect.x2);
	const y = Math.min(creationRect.y1, creationRect.y2);
	const width = Math.abs(creationRect.x2 - creationRect.x1);
	const height = Math.abs(creationRect.y2 - creationRect.y1);

	const props: ShapeConfig = {
		x,
		y,
		width,
		height,
		stroke: 'white',
		strokeWidth: 2,
		strokeScaleEnabled: false,
		fill: 'rgba(255, 255, 255, 0.1)',
	};

	switch (mode) {
		case 'rectangle':
		case 'text':
			return <Rect {...props} />;
		case 'ellipse':
			return (
				<Ellipse
					{...props}
					x={x + width / 2}
					y={y + height / 2}
					radiusX={width / 2}
					radiusY={height / 2}
				/>
			);
		default:
			return null;
	}
});
