import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Layer, Stage } from 'react-konva';
import { useWindowSize } from '@/shared/lib/window-size';
import { backgroundStore } from './background';
import { LineGrid } from './background/ui/line-grid';
import { boardStore, useCursor } from './board';
import { useCanvasContext } from './canvas-context';
import { DraggableLinePoints } from './draggable-line-points';
import { CreationDrawnLine, useDrawing, useErasing, usePrecisionErasing } from './drawing';
import { Guidelines } from './guidlines';
import { nodeSelectionStore, SelectionOverlay, useSelectionRect } from './node-selection';
import { CreationRect, CreationSizeBadge, NodeList, useNodeCreation } from './nodes';
import { Transformer } from './transformer';
import { TransformerSizeBadge } from './transformer-size-badge';

export const MainStage = React.memo(function MainStage() {
	const [mode] = useAtom(boardStore.modeAtom);
	const [zoom] = useAtom(backgroundStore.zoomAtom);
	const [backgroundPosition] = useAtom(backgroundStore.backgroundPositionAtom);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);

	const { stageRef, handleZoomWheel, handleBackgroundDragPointerDown } = useCanvasContext();
	const { width, height } = useWindowSize();

	useCursor();
	const { handleSelectionRectPointerDown, handleSelectionRectPointerMove } = useSelectionRect();
	const { handleNodeCreationPointerDown, handleNodeCreationPointerMove } = useNodeCreation();
	const { handleDrawingPointerDown } = useDrawing();
	const { handleErasingPointerDown } = useErasing();
	const { handlePrecisionErasingPointerDown } = usePrecisionErasing();

	return (
		<Stage
			className="absolute left-0 top-0 bg-neutral-800 touch-none pointer-events-auto"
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
			onContextMenu={event => event.evt.preventDefault()}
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
				<CreationDrawnLine />
				<CreationRect />
				<CreationSizeBadge />
				<Guidelines />
			</Layer>
		</Stage>
	);
});
