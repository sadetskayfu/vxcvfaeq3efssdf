import * as React from 'react';
import { useAtom } from 'jotai';
import { Rect } from 'react-konva';
import { nodeSelectionStore } from '../model/node-selection';

export const SelectionRect = React.memo(function SelectionRect() {
	const [selectionRect] = useAtom(nodeSelectionStore.selectionRectAtom);
	const [isSelection] = useAtom(nodeSelectionStore.isSelectionAtom);

	if (!isSelection || !selectionRect) {
		return null;
	}

	return (
		<Rect
			x={Math.min(selectionRect.x1, selectionRect.x2)}
			y={Math.min(selectionRect.y1, selectionRect.y2)}
			width={Math.abs(selectionRect.x2 - selectionRect.x1)}
			height={Math.abs(selectionRect.y2 - selectionRect.y1)}
			strokeScaleEnabled={false}
			fill="rgba(129, 140, 248, 0.2)"
			stroke='rgba(129, 140, 248, 1)'
			strokeWidth={2}
		/>
	);
});
