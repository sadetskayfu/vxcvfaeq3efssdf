import * as React from 'react';
import { useAtomValue } from 'jotai';
import { boardStore } from '@/features/board/store/board';
import { panStore } from '@/features/board/store/pan';
import { zoomStore } from '@/features/board/store/zoom';
import { useTheme } from '@/shared/lib/theme';
import { useWindowSize } from '@/shared/lib/window-size';
import { COLORS } from '@/shared/tokens/colors';
import { getVisibleStageBounds } from '../../utils/get-visible-stage-bounds';
import { DotGrid } from './dot-grid';
import { LineGrid } from './line-grid';

export const Grid = React.memo(function Grid() {
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);
	const gridVariant = useAtomValue(boardStore.getGridVariant);

	const { windowWidth, windowHeight } = useWindowSize();
	const { theme } = useTheme();

	const gridColor = theme === 'dark' ? COLORS['neutral-950'] : COLORS['neutral-300'];

	if (gridVariant === 'hidden') {
		return null;
	}

	const bounds = getVisibleStageBounds({
		zoom,
		stagePosition,
		windowWidth,
		windowHeight,
	});

	switch (gridVariant) {
		case 'lines':
			return <LineGrid zoom={zoom} bounds={bounds} color={gridColor} />;
		case 'dots':
			return <DotGrid zoom={zoom} bounds={bounds} />;
		default:
			return null;
	}
});
