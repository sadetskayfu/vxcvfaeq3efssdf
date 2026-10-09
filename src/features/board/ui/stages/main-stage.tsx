import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { Layer, Stage } from 'react-konva';
import { useWindowSize } from '@/shared/lib/window-size';
import { useBoardContext } from '../../board-context';
import { boardStore, useCursor } from '../../model';
import { DraggableLinePoints } from '../../modules/draggable-line-points';
import {
	CreationDrawnLine,
	useDrawing,
	useErasing,
	usePrecisionErasing,
} from '../../modules/drawing';
import { Guidelines } from '../../modules/guidlines';
import {
	CreationLine,
	CreationShape,
	CreationSizeBadge,
	useFrameCreation,
	useLineCreation,
	useShapeCreation,
	useTextCreation,
} from '../../modules/node-creation';
import {
	nodeSelectionStore,
	SelectionOverlay,
	useSelectionRect,
} from '../../modules/node-selection';
import { NodeList } from '../../modules/nodes';
import { panStore } from '../../modules/pan';
import {
	Transformer,
	TransformerRotationBadge,
	TransformerSizeBadge,
} from '../../modules/transformer';
import { zoomStore } from '../../modules/zoom';
import { LineGrid } from '../grid';

export const MainStage = React.memo(function MainStage() {
	const mode = useAtomValue(boardStore.modeAtom);
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);
	const hasStageDragged = useAtomValue(panStore.hasStageDraggedAtom);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);
	const setOpenedContextMenu = useSetAtom(boardStore.openedContextMenuAtom);

	const { stageRef, handleStageDragPointerDown } = useBoardContext();
	const { windowHeight, windowWidth } = useWindowSize();

	useCursor();
	const { handleSelectionRectPointerDown, handleSelectionRectPointerMove } = useSelectionRect();
	const { handleFrameCreationPointerClick } = useFrameCreation();
	const { handleShapeCreationPointerDown } = useShapeCreation();
	const { handleLineCreationPointerDown } = useLineCreation();
	const { handleTextCreationPointerDown } = useTextCreation();
	const { handleDrawingPointerDown } = useDrawing();
	const { handleErasingPointerDown } = useErasing();
	const { handlePrecisionErasingPointerDown } = usePrecisionErasing();

	return (
		<Stage
			className="absolute left-0 top-0 touch-none pointer-events-auto bg-neutral-800"
			ref={stageRef}
			width={windowWidth}
			height={windowHeight}
			onPointerDown={event => {
				handleStageDragPointerDown(event);
				handleSelectionRectPointerDown(event);
				handleShapeCreationPointerDown(event);
				handleLineCreationPointerDown(event);
				handleTextCreationPointerDown(event);
				handleDrawingPointerDown(event);
				handleErasingPointerDown(event);
				handlePrecisionErasingPointerDown(event);

				if (
					event.evt.button === 0 &&
					event.target === event.target.getStage() &&
					!event.evt.shiftKey &&
					!event.evt.ctrlKey
				) {
					clearSelectedNodes();
				}
			}}
			onPointerMove={event => {
				handleSelectionRectPointerMove(event);
			}}
			onPointerUp={event => {
				if (
					event.evt.button === 2 &&
					!hasStageDragged &&
					event.target === event.target.getStage()
				) {
					clearSelectedNodes();
					setOpenedContextMenu('board');
				}
			}}
			onPointerClick={event => {
				handleFrameCreationPointerClick(event);
			}}
			scaleX={zoom}
			scaleY={zoom}
			x={stagePosition.x}
			y={stagePosition.y}
		>
			<Layer listening={false}>
				<LineGrid />
			</Layer>
			<Layer listening={mode === 'selection' ? true : false}>
				<NodeList />
			</Layer>
			<Layer listening={mode === 'idle' ? false : true}>
				<SelectionOverlay />
				<DraggableLinePoints />
				<Transformer />
				<TransformerSizeBadge />
				<TransformerRotationBadge />
				<CreationDrawnLine />
				<CreationShape />
				<CreationLine />
				<CreationSizeBadge />
				<Guidelines />
			</Layer>
		</Stage>
	);
});
