import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Circle } from 'react-konva';
import { backgroundStore } from '../../background';
import { nodeSelectionStore } from '../../node-selection';
import { useDragLinePoints } from '../model';
import { nodesStore } from '../../nodes';

export const DraggableLinePoints = React.memo(function DraggableLinePoints() {
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const selectedLine = useAtomValue(nodeSelectionStore.getSoloSelectedLine);
    const isNodesDraggingAtom = useAtomValue(nodesStore.isNodesDraggingAtom)

	const { isDragging, handleDragLinePointsPointerDown } = useDragLinePoints();

	if (!selectedLine || isNodesDraggingAtom) {
		return null;
	}

    const minVisibleDist = 20 / zoom

	return (
		<React.Fragment>
			{selectedLine.points.map((point, index) => {
                let isVisible = !isDragging

                if (!point.touched) {
                    const prevPoint = selectedLine.points[index - 1]
                    const nextPoint = selectedLine.points[index + 1]

                    const distToPrev = Math.hypot(prevPoint.x - point.x, prevPoint.y - point.y)
                    const distToNext = Math.hypot(nextPoint.x - point.x, nextPoint.y - point.y)

                    if (distToPrev < minVisibleDist || distToNext < minVisibleDist) {
                        isVisible = false
                    }
                }

				return (
					<Circle
						key={index}
						x={point.x}
						y={point.y}
                        visible={isVisible}
						radius={6 / zoom}
						fill={point.touched ? "#262626" : 'white'}
						stroke={point.touched ? 'white' : '#262626'}
						strokeWidth={point.touched ? 2 : 4}
						strokeScaleEnabled={false}
						perfectDrawEnabled={false}
						onPointerDown={event => handleDragLinePointsPointerDown(index, event)}
					/>
				);
			})}
		</React.Fragment>
	);
});
