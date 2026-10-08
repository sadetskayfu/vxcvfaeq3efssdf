import * as React from 'react';
import type { MapProjection } from '../model';
import type { Rect } from '@/features/board/types';

const NODE_FILL = '#525252';
const SELECTED_NODE_FILL = '#4ade80';
const MIN_NODE_SIZE = 1.5;

export const MapNodes = React.memo(function MapNodes({
	nodeRects,
	selectedNodeIds,
	projection,
}: {
	nodeRects: Record<string, Rect>;
	selectedNodeIds: Set<string>;
	projection: MapProjection;
}) {
	return (
		<React.Fragment>
			{Object.entries(nodeRects).map(([id, rect]) => {
				const mapRect = projection.toMapRect(rect);
				const isSelected = selectedNodeIds.has(id);

				return (
					<rect
						key={id}
						x={mapRect.x}
						y={mapRect.y}
						width={Math.max(mapRect.width, MIN_NODE_SIZE)}
						height={Math.max(mapRect.height, MIN_NODE_SIZE)}
						fill={isSelected ? SELECTED_NODE_FILL : NODE_FILL}
					/>
				);
			})}
		</React.Fragment>
	);
});
