import * as React from 'react';
import { BOARD_SHORTCUTS } from '@/features/board/board-shortcuts';
import { Button } from '@/shared/ui/button';
import type { FigureType } from '@/features/board/model/nodes';

export const BoardToolbarFigureButton = React.memo(function BoardToolbarFigureButton({
	src,
	label,
	figureType,
	pressed,
	setCreationFigureType,
	setDraggableFigureType,
}: {
	src: string;
	label: string;
	figureType: FigureType;
	pressed: boolean;
	setDraggableFigureType: (figureType: FigureType | null) => void;
	setCreationFigureType: (figureType: FigureType) => void;
}) {
	return (
		<Button
			className="h-15 w-15 p-3"
			aria-label={label}
			aria-pressed={pressed ? 'true' : 'false'}
			aria-keyshortcuts={
				figureType === 'rect'
					? BOARD_SHORTCUTS['rectangle-creation'].ariaKeyshortcuts
					: figureType === 'ellipse'
						? BOARD_SHORTCUTS['ellipse-creation'].ariaKeyshortcuts
						: undefined
			}
			variant={pressed ? 'ghost' : 'clear'}
			color={pressed ? 'accent' : 'secondary'}
			borderProps={{ alwaysVisible: pressed }}
			onClick={() => setCreationFigureType(figureType)}
		>
			<img
				src={src}
				draggable="true"
				onDragStart={() => setDraggableFigureType(figureType)}
				onDragEnd={() => setDraggableFigureType(null)}
			/>
			{(figureType === 'rect' || figureType === 'ellipse') && (
				<span className="absolute font-bold text-neutral-800" aria-hidden="true">
					{figureType === 'rect'
						? BOARD_SHORTCUTS['rectangle-creation'].displayKeyshortcuts
						: BOARD_SHORTCUTS['ellipse-creation'].displayKeyshortcuts}
				</span>
			)}
		</Button>
	);
});
