import * as React from 'react';
import { useAtom } from 'jotai';
import { Rect } from 'react-konva';
import { useTheme } from '@/shared/lib/theme';
import { TOKENS } from '@/shared/tokens';
import { selectionStore } from '../../store/selection';

export const SelectionRect = React.memo(function SelectionRect() {
	const [selectionRect] = useAtom(selectionStore.selectionRectAtom);
	const [isSelecting] = useAtom(selectionStore.isSelectingAtom);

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
			fill={theme === 'dark' ? TOKENS.Colors.Accent_500_10 : TOKENS.Colors.Accent_700_10}
			stroke={theme === 'dark' ? TOKENS.Colors.Accent_500 : TOKENS.Colors.Accent_700}
			strokeWidth={TOKENS.StrokeWidth.Base}
		/>
	);
});
