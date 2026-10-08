import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useWindowSize } from '@/shared/lib/window-size';
import { backgroundStore } from '../../background/model/store';
import { mapStore } from './store';
import { usePanLimits } from './use-pan-limits';

/**
 * Re-applies the pan limits whenever the outermost shapes, the zoom or the
 * window size change — for example right after a shape was moved, resized or
 * deleted. Does nothing while the current position is already valid.
 */
export function usePanLimitSync() {
	const backgroundPosition = useAtomValue(backgroundStore.backgroundPositionAtom);
	const panArea = useAtomValue(mapStore.panAreaAtom);
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const setBackgroundPosition = useSetAtom(backgroundStore.backgroundPositionAtom);

	const { windowWidth, windowHeight } = useWindowSize();
	const { clampPosition } = usePanLimits();

	React.useEffect(() => {
		const clampedPosition = clampPosition(backgroundPosition);

		if (
			clampedPosition.x === backgroundPosition.x &&
			clampedPosition.y === backgroundPosition.y
		) {
			return;
		}

		setBackgroundPosition(clampedPosition);
	}, [
		backgroundPosition,
		panArea,
		zoom,
		windowWidth,
		windowHeight,
		clampPosition,
		setBackgroundPosition,
	]);
}
