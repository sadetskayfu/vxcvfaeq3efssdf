import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Layer, Stage } from 'react-konva';
import { backgroundStore, useBackgroundDragging, useZoom } from './background';
import { boardStore } from './board';
import { useCanvasContext } from './canvas-context';
import { Guidelines } from './guidlines';
import { useWindowSize } from './hooks/use-window-size';
import { LineAnchors } from './line-anchors';
import { nodeSelectionStore, SelectionOverlay, useSelectionRect } from './node-selection';
import { CreationRect, CreationSizeBadge, NodeList, useNodeCreation } from './nodes';
import { Transformer } from './transformer';
import { TransformerSizeBadge } from './transformer-size-badge';

export const MainStage = React.memo(function MainStage() {
	const [mode] = useAtom(boardStore.modeAtom);
	const [zoom] = useAtom(backgroundStore.zoomAtom);
	const [backgroundPosition] = useAtom(backgroundStore.backgroundPositionAtom);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);

	const { stageRef } = useCanvasContext();
	const { windowSize } = useWindowSize();

	const { handleSelectionRectPointerDown, handleSelectionRectPointerMove } = useSelectionRect();
	const { handleNodeCreationPointerDown, handleNodeCreationPointerMove } = useNodeCreation();
	const { handleBackgroundDraggingPointerDown, stopBackgroundDraggingAnimate } =
		useBackgroundDragging();
	const { handleZoomWheel } = useZoom(stopBackgroundDraggingAnimate);

	return (
		<Stage
			className="bg-neutral-800 touch-none"
			ref={stageRef}
			width={windowSize.width}
			height={windowSize.height}
			onWheel={handleZoomWheel}
			onPointerDown={event => {
				handleBackgroundDraggingPointerDown(event);
				handleSelectionRectPointerDown(event);
				handleNodeCreationPointerDown(event);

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
			<Layer listening={mode === 'selection' ? true : false}>
				<NodeList />
			</Layer>
			<Layer listening={mode === 'idle' ? false : true}>
				<SelectionOverlay />
				<LineAnchors />
				<Transformer />
				<TransformerSizeBadge />
				<CreationRect />
				<CreationSizeBadge />
			</Layer>
			<Layer listening={false}>
				<Guidelines />
			</Layer>
		</Stage>
	);
});
