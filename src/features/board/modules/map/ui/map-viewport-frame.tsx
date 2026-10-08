import * as React from 'react';
import type { MapProjection } from '../model';
import type { Rect } from '@/features/board/types';

export const MapViewportFrame = React.memo(function MapViewportFrame({
	visibleRect,
	projection,
}: {
	visibleRect: Rect;
	projection: MapProjection;
}) {
	const mapRect = projection.toMapRect(visibleRect);

	return (
		<rect
			x={mapRect.x}
			y={mapRect.y}
			width={Math.max(mapRect.width, 0)}
			height={Math.max(mapRect.height, 0)}
			fill="rgba(74, 222, 128, 0.12)"
			stroke="#4ade80"
			strokeWidth={1.5}
			pointerEvents="none"
		/>
	);
});
