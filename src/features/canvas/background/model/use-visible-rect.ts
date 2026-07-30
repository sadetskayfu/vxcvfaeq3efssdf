import * as React from 'react';
import { useAtom } from 'jotai';
import { useWindowSize } from '@/shared/lib/window-size';
import { backgroundStore } from './store';

export function useVisibleRect() {
	const [backgroundPosition] = useAtom(backgroundStore.backgroundPositionAtom);
	const [zoom] = useAtom(backgroundStore.zoomAtom);

	const { width, height } = useWindowSize();

	return React.useMemo(() => {
		const left = -backgroundPosition.x / zoom;
		const top = -backgroundPosition.y / zoom;
		const right = left + width / zoom;
		const bottom = top + height / zoom;

		return { x: left, y: top, width: right - left, height: bottom - top };
	}, [backgroundPosition, zoom, width, height]);
}
