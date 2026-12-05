import * as React from 'react';
import { useAtomValue } from 'jotai';
import { boardStore } from '@/features/board/store/board';
import { useTheme } from '@/shared/lib/theme';
import { COLORS } from '@/shared/tokens/colors';
import { stageStore } from '../../store/stage';
import { DotGrid } from './dot-grid';
import { LineGrid } from './line-grid';

export const Grid = React.memo(function Grid() {
	const zoom = useAtomValue(stageStore.zoomAtom);
	const visibleStageBounds = useAtomValue(stageStore.visibleStageBoundsAtom);
	const gridVariant = useAtomValue(boardStore.getGridVariant);

	const { theme } = useTheme();

	const gridColor = theme === 'dark' ? COLORS['neutral-950'] : COLORS['neutral-300'];

	if (gridVariant === 'hidden') {
		return null;
	}

	switch (gridVariant) {
		case 'lines':
			return <LineGrid zoom={zoom} bounds={visibleStageBounds} color={gridColor} />;
		case 'dots':
			return <DotGrid zoom={zoom} bounds={visibleStageBounds} />;
		default:
			return null;
	}
});
