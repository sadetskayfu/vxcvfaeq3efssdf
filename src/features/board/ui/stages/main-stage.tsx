import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { Layer, Stage } from 'react-konva';
import { useWindowSize } from '@/shared/lib/window-size';
import { useBoardContext } from '../../board-context';
import { boardStore, useCursor } from '../../model';
import { backgroundStore, LineGrid } from '../../modules/background';
import { DraggableLinePoints } from '../../modules/draggable-line-points';
import {
	CreationDrawnLine,
	useDrawing,
	useErasing,
	usePrecisionErasing,
} from '../../modules/drawing';
import { Guidelines } from '../../modules/guidlines';
import {
	nodeSelectionStore,
	SelectionOverlay,
	useSelectionRect,
} from '../../modules/node-selection';
import { CreationRect, CreationSizeBadge, NodeList, useNodeCreation } from '../../modules/nodes';
import {
	Transformer,
	TransformerRotationBadge,
	TransformerSizeBadge,
} from '../../modules/transformer';

export const MainStage = React.memo(function MainStage() {
	const mode = useAtomValue(boardStore.modeAtom);
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const backgroundPosition = useAtomValue(backgroundStore.backgroundPositionAtom);
	const hasBackgroundDragged = useAtomValue(backgroundStore.hasBackgroundDraggedAtom);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);
	const setOpenedContextMenu = useSetAtom(boardStore.openedContextMenuAtom);

	const { stageRef, handleZoomWheel, handleBackgroundDragPointerDown } = useBoardContext();
	const { width, height } = useWindowSize();

	useCursor();
	const { handleSelectionRectPointerDown, handleSelectionRectPointerMove } = useSelectionRect();
	const { handleNodeCreationPointerDown, handleNodeCreationPointerMove } = useNodeCreation();
	const { handleDrawingPointerDown } = useDrawing();
	const { handleErasingPointerDown } = useErasing();
	const { handlePrecisionErasingPointerDown } = usePrecisionErasing();

	return (
		<Stage
			className="absolute left-0 top-0 touch-none pointer-events-auto bg-neutral-800"
			ref={stageRef}
			width={width}
			height={height}
			onWheel={handleZoomWheel}
			onPointerDown={event => {
				handleBackgroundDragPointerDown(event);
				handleSelectionRectPointerDown(event);
				handleNodeCreationPointerDown(event);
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
				handleNodeCreationPointerMove(event);
			}}
			onPointerUp={event => {
				if (
					event.evt.button === 2 &&
					!hasBackgroundDragged &&
					event.target === event.target.getStage()
				) {
					clearSelectedNodes();
					setOpenedContextMenu('board');
				}
			}}
			scaleX={zoom}
			scaleY={zoom}
			x={backgroundPosition.x}
			y={backgroundPosition.y}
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
				<CreationRect />
				<CreationSizeBadge />
				<Guidelines />
			</Layer>
		</Stage>
	);
});
