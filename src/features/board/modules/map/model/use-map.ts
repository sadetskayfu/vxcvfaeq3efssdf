import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useWindowSize } from '@/shared/lib/window-size';
import { getVisibleRect } from '../../background/helpers';
import { backgroundStore } from '../../background/model/store';
import { MAP_HEIGHT, MAP_INSET, MAP_WIDTH } from './constants';
import { getBackgroundPositionForPoint, getMapProjection } from './helpers';
import { mapStore } from './store';
import { usePanLimits } from './use-pan-limits';
import type { Position } from '@/features/board/types';

/**
 * Everything the map needs: the projected pan area, the current viewport rect
 * and the pointer handlers that move the board.
 */
export function useMap() {
	const mapRef = React.useRef<SVGSVGElement>(null);

	const panArea = useAtomValue(mapStore.panAreaAtom);
	const nodeRects = useAtomValue(mapStore.nodeRectsAtom);
	const backgroundPosition = useAtomValue(backgroundStore.backgroundPositionAtom);
	const zoom = useAtomValue(backgroundStore.zoomAtom);

	const setBackgroundPosition = useSetAtom(backgroundStore.backgroundPositionAtom);

	const { windowWidth, windowHeight } = useWindowSize();
	const { clampPosition } = usePanLimits();

	const isDraggingRef = React.useRef(false);
	const [isMapDragging, setIsMapDragging] = React.useState(false);

	const visibleRect = React.useMemo(
		() =>
			getVisibleRect({
				stagePosition: backgroundPosition,
				stageZoom: zoom,
				windowWidth,
				windowHeight,
			}),
		[backgroundPosition, zoom, windowWidth, windowHeight]
	);

	const projection = React.useMemo(
		() => getMapProjection({ bounds: panArea, width: MAP_WIDTH, height: MAP_HEIGHT, inset: MAP_INSET }),
		[panArea]
	);

	const moveViewportTo = useStableCallback((point: Position) => {
		const worldPoint = projection.toWorld(point);

		setBackgroundPosition(
			clampPosition(
				getBackgroundPositionForPoint({
					point: worldPoint,
					zoom,
					viewportWidth: windowWidth,
					viewportHeight: windowHeight,
				})
			)
		);
	});

	const getMapPoint = React.useCallback((clientX: number, clientY: number): Position | null => {
		const rect = mapRef.current?.getBoundingClientRect();

		if (!rect) {
			return null;
		}

		return { x: clientX - rect.left, y: clientY - rect.top };
	}, []);

	const handlePointerDown = useStableCallback((event: React.PointerEvent<SVGSVGElement>) => {
		if (event.button !== 0) {
			return;
		}

		event.currentTarget.setPointerCapture(event.pointerId);

		isDraggingRef.current = true;
		setIsMapDragging(true);

		const point = getMapPoint(event.clientX, event.clientY);

		if (point) {
			moveViewportTo(point);
		}
	});

	const handlePointerMove = useStableCallback((event: React.PointerEvent<SVGSVGElement>) => {
		if (!isDraggingRef.current) {
			return;
		}

		const point = getMapPoint(event.clientX, event.clientY);

		if (point) {
			moveViewportTo(point);
		}
	});

	const handlePointerUp = useStableCallback((event: React.PointerEvent<SVGSVGElement>) => {
		if (!isDraggingRef.current) {
			return;
		}

		if (event.currentTarget.hasPointerCapture(event.pointerId)) {
			event.currentTarget.releasePointerCapture(event.pointerId);
		}

		isDraggingRef.current = false;
		setIsMapDragging(false);
	});

	return {
		mapRef,
		panArea,
		nodeRects,
		visibleRect,
		projection,
		isMapDragging,
		handlePointerDown,
		handlePointerMove,
		handlePointerUp,
	};
}
