import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Layer, Stage } from 'react-konva';
import { CanvasContext } from './canvas-context';
import { useWindowSize } from './hooks/use-window-size';
import { backgroundStore, useBackgroundDragging, useZoom } from './model/background';
import { boardStore } from './model/board';
import { nodeManagerStore, useCreationRect, useNodeRefs } from './model/node-manager';
import {
	nodeSelectionStore,
	useSelectionOverlayRefs,
	useSelectionRect,
} from './model/node-selection';
import { Dots } from './ui/background/dots';
import { CreationRect } from './ui/creation-rect';
import { NodeList } from './ui/node-list';
import { SelectionOverlay } from './ui/selection-overlay';
import { SelectionRect } from './ui/selection-rect';
import { Transformer } from './ui/transformer';
import type { Position } from './types';
import type Konva from 'konva';

export function Canvas() {
	const stageRef = React.useRef<Konva.Stage>(null);

	const [mode, setMode] = useAtom(boardStore.modeAtom);
	const [zoom] = useAtom(backgroundStore.zoomAtom);
	const [backgroundPosition] = useAtom(backgroundStore.backgroundPositionAtom);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);
	const addShapeNode = useSetAtom(nodeManagerStore.addShapeNode);

	const { handleZoomWheel } = useZoom(stageRef);
	const { handleBackgroundDraggingPointerDown } = useBackgroundDragging();
	const { windowSize } = useWindowSize();
	const { nodeRefs, setNodeRef } = useNodeRefs();
	const { selectionOverlayRefs, setSelectionOverlayRef } = useSelectionOverlayRefs();

	const { handleSelectionRectPointerDown, handleSelectionRectPointerMove } =
		useSelectionRect(nodeRefs);
	const { handleCreationRectPointerDown, handleCreationRectPointerMove } = useCreationRect();

	const contextValue: CanvasContext = React.useMemo(
		() => ({ stageRef, selectionOverlayRefs, nodeRefs, setSelectionOverlayRef, setNodeRef }),
		[stageRef, selectionOverlayRefs]
	);

	console.log(zoom);

	return (
		<React.Fragment>
			<Dots />
			<CanvasContext.Provider value={contextValue}>
				<Stage
					className="bg-neutral-800"
					ref={stageRef}
					width={windowSize.width}
					height={windowSize.height}
					onWheel={handleZoomWheel}
					onPointerDown={event => {
						handleBackgroundDraggingPointerDown(event);
						handleSelectionRectPointerDown(event);
						handleCreationRectPointerDown(event);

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
						handleCreationRectPointerMove(event);
					}}
					onPointerUp={event => {
						if (event.evt.button === 0) {
							if (mode === 'add-shape-node') {
								addShapeNode(event.target.getStage()?.getRelativePointerPosition() as Position);
								setMode('selection');
							}
						}
					}}
					onContextMenu={event => event.evt.preventDefault()}
					scaleX={zoom}
					scaleY={zoom}
					x={backgroundPosition.x}
					y={backgroundPosition.y}
				>
					<Layer listening={mode === 'idle' ? false : true}>
						<NodeList />
					</Layer>
					<Layer listening={mode === 'idle' ? false : true}>
						<SelectionOverlay />
						<Transformer />
						<CreationRect />
					</Layer>
				</Stage>
				<Stage
					width={windowSize.width}
					height={windowSize.height}
					style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
				>
					<Layer listening={false}>
						<SelectionRect />
					</Layer>
				</Stage>
			</CanvasContext.Provider>
		</React.Fragment>
	);
}
