import { useAtomValue, useSetAtom } from 'jotai';
import { Layer, Stage } from 'react-konva';
import { useBoardContext } from '../board-context';
import { useBoardHandlersContext } from '../board-handlers-context';
import { SnapGuides } from '../modules/snapping';
import { boardStore } from '../store/board';
import { boardModeAtom } from '../store/board/state';
import { nodesStore } from '../store/nodes';
import { stageStore } from '../store/stage';
import { DrawingPreview, EraserTrail, useEraser, usePen } from './drawing';
import { DropHighlight } from './drop-highlight';
import { Grid } from './grid';
import { LinePointsEditor } from './line-points-editor';
import { NodeList, useFigureCreation, useFrameCreation, useLineCreation } from './nodes';
import { SelectionOverlayList, useSelectionRect } from './selection';
import { Transformer, TransformerRotationBadge, TransformerSizeBadge } from './transformer';
import { TOKENS } from '@/shared/tokens';
import { useTheme } from '@/shared/lib/theme';

export function MainStage() {
	const boardMode = useAtomValue(boardModeAtom);
	const zoom = useAtomValue(stageStore.zoomAtom);
	const stagePosition = useAtomValue(stageStore.stagePositionAtom);
	const stageSize = useAtomValue(stageStore.stageSizeAtom);
	const isStageWasDragged = useAtomValue(stageStore.isStageWasDraggedAtom);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);
	const setBoardContextMenuContentType = useSetAtom(boardStore.boardContextMenuContetTypeAtom);

	const { stageRef, nodesLayerRef, handleStageDragPointerDown } = useBoardContext();
	const { snappingController } = useBoardHandlersContext();
	const { handleFigureCreationPointerDown } = useFigureCreation();
	const { handleLineCreationPointerDown } = useLineCreation();
	const { handleFrameCreationPointerClick } = useFrameCreation();
	const { handleSelectionRectPointerDown } = useSelectionRect();
	const { handlePenPointerDown, penPreview } = usePen();
	const { handleEraserPointerDown, eraserTrail } = useEraser();

	const { theme } = useTheme()

	return (
		<Stage
			className="pointer-events-auto touch-none"
			ref={stageRef}
			width={stageSize.width}
			height={stageSize.height}
			x={stagePosition.x}
			y={stagePosition.y}
			scaleX={zoom}
			scaleY={zoom}
			onContextMenu={event => event.evt.preventDefault()}
			onPointerDown={event => {
				handleSelectionRectPointerDown(event);
				handleStageDragPointerDown(event);
				handleFigureCreationPointerDown(event);
				handleLineCreationPointerDown(event);
				handleFrameCreationPointerClick(event);
				handlePenPointerDown(event);
				handleEraserPointerDown(event);

				if (
					event.evt.button === 0 &&
					event.target === event.target.getStage() &&
					!event.evt.shiftKey &&
					!event.evt.ctrlKey
				) {
					clearSelectedNodes();
				}
			}}
			onMouseUp={event => {
				if (
					event.evt.button === 2 &&
					event.target === event.target.getStage() &&
					!isStageWasDragged
				) {
					clearSelectedNodes();
					setBoardContextMenuContentType('board');
				}
			}}
		>
			<Layer listening={false}>
				<Grid />
			</Layer>
			<Layer ref={nodesLayerRef} listening={boardMode === 'selection' ? true : false}>
				<NodeList />
			</Layer>
			<Layer listening={boardMode === 'idle' ? false : true}>
				<SelectionOverlayList />
				<DropHighlight />
				<Transformer />
				<TransformerSizeBadge />
				<TransformerRotationBadge />
				<LinePointsEditor />
				<DrawingPreview preview={penPreview} />
				<EraserTrail trail={eraserTrail} />
				<SnapGuides
					store={snappingController.guideStore}
					scale={zoom}
					x={stagePosition.x}
					y={stagePosition.y}
					cornerRadius={TOKENS.CornerRadius.Sm}
					fillColor={TOKENS.Colors.Accent_500}
					textColor={TOKENS.Colors.Neutral_950}
					fontFamily={TOKENS.FontFamily.Base}
					fontSize={TOKENS.FontSize.Md}
					fontStyle={TOKENS.FontWeight.Regular}
					guideColor={theme === 'dark' ? TOKENS.Colors.White : TOKENS.Colors.Neutral_950}
				/>
			</Layer>
		</Stage>
	);
}
