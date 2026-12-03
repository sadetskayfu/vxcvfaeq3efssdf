import * as React from 'react';
import { useAtom } from 'jotai';
import { Rect } from 'react-konva';
import { useTheme } from '@/shared/lib/theme';
import { COLORS } from '@/shared/tokens/colors';
import { nodeSelectionStore } from '../../store/node-selection';

export const SelectionRect = React.memo(function SelectionRect() {
	const [selectionRect] = useAtom(nodeSelectionStore.selectionRectAtom);
	const [isSelecting] = useAtom(nodeSelectionStore.isSelectingAtom);

	const { theme } = useTheme();

	if (!isSelecting || !selectionRect) {
		return null;
	}

	return (
		<Rect
			x={Math.min(selectionRect.x1, selectionRect.x2)}
			y={Math.min(selectionRect.y1, selectionRect.y2)}
			width={Math.abs(selectionRect.x2 - selectionRect.x1)}
			height={Math.abs(selectionRect.y2 - selectionRect.y1)}
			strokeScaleEnabled={false}
			fill={theme === 'dark' ? COLORS['accent-500/10'] : COLORS['accent-700/10']}
			stroke={theme === 'dark' ? COLORS['accent-500'] : COLORS['accent-700']}
			strokeWidth={2}
		/>
	);
});
