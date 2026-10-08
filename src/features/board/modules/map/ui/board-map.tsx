import * as React from 'react';
import { useAtomValue } from 'jotai';
import { cn } from 'tailwind-variants';
import { boardStore } from '@/features/board/model';
import { useTranslation } from '@/shared/lib/translation';
import { nodeSelectionStore } from '../../node-selection';
import { MAP_HEIGHT, MAP_WIDTH } from '../model/constants';
import { useMap } from '../model/use-map';
import { MapNodes } from './map-nodes';
import { MapViewportFrame } from './map-viewport-frame';

/**
 * Mini map of the whole area available for moving the board. The green frame is
 * the part of the board that is currently on screen; clicking or dragging
 * anywhere on the map moves the board there.
 */
export const BoardMap = React.memo(function BoardMap() {
	const selectedNodeIds = useAtomValue(nodeSelectionStore.selectedNodeIdsAtom);
	const isVisible = useAtomValue(boardStore.isVisibleMap);

	const { t } = useTranslation();

	const {
		mapRef,
		panArea,
		nodeRects,
		visibleRect,
		projection,
		isMapDragging,
		handlePointerDown,
		handlePointerMove,
		handlePointerUp,
	} = useMap();

	if (!isVisible) {
		return null;
	}

	const areaRect = projection.toMapRect(panArea);

	return (
		<div className="absolute bottom-24 right-5 p-2 bg-neutral-900 border border-neutral-800 shadow-xl shadow-neutral-950">
			<div className="flex items-center pb-1">
				<span className="text-xs text-neutral-400 select-none">{t('Map')}</span>
			</div>
			<svg
				ref={mapRef}
				width={MAP_WIDTH}
				height={MAP_HEIGHT}
				className={cn(
					'block touch-none bg-neutral-950',
					isMapDragging ? 'cursor-grabbing' : 'cursor-grab'
				)}
				onPointerDown={handlePointerDown}
				onPointerMove={handlePointerMove}
				onPointerUp={handlePointerUp}
				onPointerCancel={handlePointerUp}
			>
				<rect
					x={areaRect.x}
					y={areaRect.y}
					width={areaRect.width}
					height={areaRect.height}
					fill="#0a0a0a"
					stroke="#262626"
					strokeWidth={1}
					pointerEvents="none"
				/>
				<MapNodes nodeRects={nodeRects} selectedNodeIds={selectedNodeIds} projection={projection} />
				<MapViewportFrame visibleRect={visibleRect} projection={projection} />
			</svg>
		</div>
	);
});
