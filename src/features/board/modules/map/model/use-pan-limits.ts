import { useAtomValue, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useWindowSize } from '@/shared/lib/window-size';
import { backgroundStore } from '../../background/model/store';
import { clampPanPosition } from './helpers';
import { mapStore } from './store';
import type { Position } from '@/features/board/types';

/**
 * Board translation limited by the outermost shapes. Every write of
 * `backgroundPositionAtom` should go through this hook, so panning, inertia and
 * zooming all respect the same limits.
 */
export function usePanLimits() {
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const panArea = useAtomValue(mapStore.panAreaAtom);
	const setBackgroundPosition = useSetAtom(backgroundStore.backgroundPositionAtom);

	const { windowWidth, windowHeight } = useWindowSize();

	const clampPosition = useStableCallback((position: Position) =>
		clampPanPosition({
			position,
			zoom,
			bounds: panArea,
			viewportWidth: windowWidth,
			viewportHeight: windowHeight,
		})
	);

	const setClampedBackgroundPosition = useStableCallback(
		(position: Position | ((prev: Position) => Position)) => {
			setBackgroundPosition(prev => {
				const nextPosition = typeof position === 'function' ? position(prev) : position;

				return clampPosition(nextPosition);
			});
		}
	);

	return { clampPosition, setClampedBackgroundPosition };
}
