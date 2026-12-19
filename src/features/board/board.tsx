import * as React from 'react';
import { useTranslation } from '@/shared/lib/translation';
import { useBoardContext } from './board-context';
import { BoardHandlersContext } from './board-handlers-context';
import { MainStage, UnzoomedStage } from './canvas';
import { useDrawingHotkeys } from './canvas/drawing';
import { useFigureDrop } from './canvas/nodes';
import { useBoardCursor } from './hooks/use-board-cursor';
import { useSnappingController } from './hooks/use-snapping-controller';
import { useStageSize } from './hooks/use-stage-size';
import { ContainerNameEditor, Overlay } from './ui';

export const Board = React.memo(function Board() {
	const { boardRef } = useBoardContext();

	const { t } = useTranslation();

	useBoardCursor();
	useDrawingHotkeys();
	useStageSize();
	const { handleFigureDrop } = useFigureDrop();

	const snappingController = useSnappingController();

	const contextValue: BoardHandlersContext = React.useMemo(
		() => ({
			handleFigureDrop,
			snappingController: snappingController,
		}),
		[handleFigureDrop, snappingController]
	);

	return (
		<div className="outline-none" ref={boardRef} aria-label={t('Board')} tabIndex={0}>
			<BoardHandlersContext.Provider value={contextValue}>
				<Overlay>
					<MainStage />
				</Overlay>

				<UnzoomedStage />
				<ContainerNameEditor />
			</BoardHandlersContext.Provider>
		</div>
	);
});
