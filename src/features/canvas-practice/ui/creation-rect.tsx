import * as React from 'react';
import { useAtom } from 'jotai';
import { Rect } from 'react-konva';
import { nodeManagerStore } from '../model/node-manager';

export const CreationRect = React.memo(function CreationRect() {
	const [creationRect] = useAtom(nodeManagerStore.creationRectAtom);
	const [isCreation] = useAtom(nodeManagerStore.isCreationAtom);

	if (!isCreation || !creationRect) {
		return null;
	}

	return (
		<Rect
			x={Math.min(creationRect.x1, creationRect.x2)}
			y={Math.min(creationRect.y1, creationRect.y2)}
			width={Math.abs(creationRect.x2 - creationRect.x1)}
			height={Math.abs(creationRect.y2 - creationRect.y1)}
			strokeScaleEnabled={false}
			fill="rgba(255, 255, 255, 0.1)"
			stroke="white"
			strokeWidth={1}
		/>
	);
});
