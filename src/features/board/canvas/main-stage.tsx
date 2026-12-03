import { useAtomValue, useSetAtom } from 'jotai';
import { Layer, Stage } from 'react-konva';
import { useWindowSize } from '@/shared/lib/window-size';
import { useBoardContext } from '../board-context';
import { useBoardHandlersContext } from '../board-handlers-context';
import { useFigureCreation, useLineCreation } from '../hooks/node-creation';
import { useSelectionRect } from '../hooks/use-selection-rect';
import { SnapGuides } from '../modules/snapping';
import { boardModeAtom } from '../store/board/state';
import { nodesStore } from '../store/nodes';
import { panStore } from '../store/pan';
import { zoomStore } from '../store/zoom';
import { Grid } from './grid';
import { NodeList } from './node-list';
import { SelectionOverlayList } from './selection';
import { Transformer, TransformerRotationBadge, TransformerSizeBadge } from './transformer';

export function MainStage() {
	const boardMode = useAtomValue(boardModeAtom);
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);

	const { stageRef } = useBoardContext();
	const { handleStageDragPointerDown, snappingController } = useBoardHandlersContext();
	const { windowWidth, windowHeight } = useWindowSize();
	const { handleFigureCreationPointerDown } = useFigureCreation();
	const { handleLineCreationPointerDown } = useLineCreation();
	const { handleSelectionRectPointerDown } = useSelectionRect();

	return (
		<Stage
			className="pointer-events-auto touch-none"
			ref={stageRef}
			width={windowWidth}
			height={windowHeight}
			x={stagePosition.x}
			y={stagePosition.y}
			scaleX={zoom}
			scaleY={zoom}
			onContextMenu={event => event.evt.preventDefault()}
			onPointerDown={event => {
				snappingController.onPointerDown();

				handleSelectionRectPointerDown(event);
				handleStageDragPointerDown(event);
				handleFigureCreationPointerDown(event);
				handleLineCreationPointerDown(event);

				if (
					event.evt.button === 0 &&
					event.target === event.target.getStage() &&
					!event.evt.shiftKey &&
					!event.evt.ctrlKey
				) {
					clearSelectedNodes();
				}
			}}
		>
			<Layer listening={false}>
				<Grid />
			</Layer>
			<Layer listening={boardMode === 'selection' ? true : false}>
				<NodeList />
			</Layer>
			<Layer listening={boardMode === 'idle' ? false : true}>
				<SelectionOverlayList />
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
