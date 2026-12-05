import { useAtomValue, useSetAtom } from 'jotai';
import { Layer, Stage } from 'react-konva';
import { useBoardContext } from '../board-context';
import { useBoardHandlersContext } from '../board-handlers-context';
import { useFigureCreation, useFrameCreation, useLineCreation } from '../hooks/node-creation';
import { useSelectionRect } from '../hooks/use-selection-rect';
import { SnapGuides } from '../modules/snapping';
import { boardStore } from '../store/board';
import { boardModeAtom } from '../store/board/state';
import { nodesStore } from '../store/nodes';
import { stageStore } from '../store/stage';
import { DropHighlight } from './drop-highlight';
import { Grid } from './grid';
import { NodeList } from './node-list';
import { SelectionOverlayList } from './selection';
import { Transformer, TransformerRotationBadge, TransformerSizeBadge } from './transformer';

export function MainStage() {
	const boardMode = useAtomValue(boardModeAtom);
	const zoom = useAtomValue(stageStore.zoomAtom);
	const stagePosition = useAtomValue(stageStore.stagePositionAtom);
	const stageSize = useAtomValue(stageStore.stageSizeAtom);
	const isStageWasDragged = useAtomValue(stageStore.isStageWasDraggedAtom);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);
	const setBoardContextMenuContentType = useSetAtom(boardStore.boardContextMenuContetTypeAtom);

	const { stageRef, nodesLayerRef } = useBoardContext();
	const { handleStageDragPointerDown, snappingController } = useBoardHandlersContext();
	const { handleFigureCreationPointerDown } = useFigureCreation();
	const { handleLineCreationPointerDown } = useLineCreation();
	const { handleFrameCreationPointerClick } = useFrameCreation()
	const { handleSelectionRectPointerDown } = useSelectionRect();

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
				snappingController.init();
				handleSelectionRectPointerDown(event);
				handleStageDragPointerDown(event);
				handleFigureCreationPointerDown(event);
				handleLineCreationPointerDown(event);
				handleFrameCreationPointerClick(event)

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
				<SnapGuides
					store={snappingController.guideStore}
					scale={zoom}
					x={stagePosition.x}
					y={stagePosition.y}
				/>
			</Layer>
		</Stage>
	);
}
