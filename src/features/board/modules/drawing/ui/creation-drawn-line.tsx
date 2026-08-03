import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Line } from 'react-konva';
import { backgroundStore } from '../../background';
import { nodeCustomizationStore } from '../../node-customization';
import { getLineDash } from '../../nodes';
import { drawingStore } from '../model';

export const CreationDrawnLine = React.memo(function CreationDrawnLine() {
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const isDrawing = useAtomValue(drawingStore.isDrawingAtom);
	const drawingPoints = useAtomValue(drawingStore.drawingPointsAtom);
	const activePreset = useAtomValue(drawingStore.getActivePreset);
	const rgba = useAtomValue(
		nodeCustomizationStore.getColor({
			value: activePreset.strokeColor,
			opacity: activePreset.strokeOpacity,
		})
	);

	if (!isDrawing || drawingPoints.length === 0) {
		return null;
	}

	const strokeWidth = activePreset.strokeWidth * zoom < 1 ? 1 / zoom : activePreset.strokeWidth;

	return (
		<Line
			points={drawingPoints}
			stroke={rgba}
			strokeWidth={strokeWidth}
			dash={getLineDash(activePreset.strokeStyle, activePreset.strokeWidth, true)}
			perfectDrawEnabled={false}
			lineCap="round"
			lineJoin="round"
			tension={0.5}
			listening={false}
		/>
	);
});
