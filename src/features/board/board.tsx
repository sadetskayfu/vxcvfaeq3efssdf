import * as React from 'react';
import { useTranslation } from '@/shared/lib/translation';
import { useBoardContext } from './board-context';
import { BoardHandlersContext } from './board-handlers-context';
import { MainStage, UnzoomedStage } from './canvas';
import { useFigureDrop } from './hooks/node-creation';
import { useBoardCursor } from './hooks/use-board-cursor';
import { useStageDrag } from './hooks/use-stage-drag';
import { useZoom } from './hooks/use-zoom';
import { BoardToolbar, Overlay, ZoomToolbar } from './ui';
import { useSnappingController } from './hooks/use-snapping-controller';

export const Board = React.memo(function Board() {
	const { boardRef } = useBoardContext();

	const { t } = useTranslation();

	useBoardCursor();
	const { handleStageDragPointerDown, stopStageDragAnimate } = useStageDrag();
	const { handleZoomIn, handleZoomOut } = useZoom({ onZoomStart: stopStageDragAnimate });
	const { handleFigureDrop } = useFigureDrop();

	const snappingController = useSnappingController()

	const contextValue: BoardHandlersContext = React.useMemo(
		() => ({

			handleZoomIn,
			handleZoomOut,
			handleStageDragPointerDown,
			handleFigureDrop,
			snappingController: snappingController
		}),
		[handleZoomIn, handleZoomOut, handleStageDragPointerDown, handleFigureDrop, snappingController]
	);

	return (
		<div className="outline-none" ref={boardRef} aria-label={t('Board')} tabIndex={0}>
			<BoardHandlersContext.Provider value={contextValue}>
				<Overlay>
					<MainStage />
				</Overlay>

				<UnzoomedStage />
				<BoardToolbar />
				<div className="absolute right-5 bottom-5">
					<ZoomToolbar />
				</div>
			</BoardHandlersContext.Provider>
		</div>
	);
});
