import * as React from 'react';
import { useAtomValue } from 'jotai';
import { boardStore } from '@/features/board/store/board';
import { useTheme } from '@/shared/lib/theme';
import { stageStore } from '../../store/stage';
import { BOARD_TOKENS } from '../../tokens';
import { LineGrid } from './line-grid';

export const Grid = React.memo(function Grid() {
	const zoom = useAtomValue(stageStore.zoomAtom);
	const visibleStageBounds = useAtomValue(stageStore.visibleStageBoundsAtom);
	const gridVariant = useAtomValue(boardStore.getGridVariant);

	const { theme } = useTheme();

	const gridColor =
		theme === 'dark' ? BOARD_TOKENS.Grid.Stroke_Dark : BOARD_TOKENS.Grid.Stroke_Light;

	if (gridVariant === 'hidden') {
		return null;
	}

	switch (gridVariant) {
		case 'lines':
			return <LineGrid zoom={zoom} bounds={visibleStageBounds} color={gridColor} />;
		case 'dots':
			return <LineGrid zoom={zoom} bounds={visibleStageBounds} color={gridColor} />;
		default:
			return null;
	}
});
