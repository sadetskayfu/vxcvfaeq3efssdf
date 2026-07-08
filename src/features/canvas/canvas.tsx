import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Layer, Stage } from 'react-konva';
import { CanvasContext } from './canvas-context';
import { useWindowSize } from './hooks/use-window-size';
import { LineAnchors, useLineAnchorsRefs } from './line-anchors';
import { backgroundStore, useBackgroundDragging, useZoom } from './model/background';
import { boardStore } from './model/board';
import { useNodeCreation, useNodeRefs } from './model/node-manager';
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
import type Konva from 'konva';
import { useElementFocus } from '@/shared/hooks/use-element-focus';
import { useHotkeys } from './hotkeys/use-hotkeys';
import { CanvasMainToolbar } from './ui/toolbars/main-toolbar/canvas-main-toolbar';

export function Canvas() {
	const stageRef = React.useRef<Konva.Stage>(null);

	const [mode] = useAtom(boardStore.modeAtom);
	const [zoom] = useAtom(backgroundStore.zoomAtom);
	const [backgroundPosition] = useAtom(backgroundStore.backgroundPositionAtom);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);

	const { elementRef } = useElementFocus(true);
	const { handleHotkeys } = useHotkeys()
	const { handleBackgroundDraggingPointerDown, stopBackgroundDraggingAnimate } = useBackgroundDragging();
	const { handleZoomWheel } = useZoom(stageRef, stopBackgroundDraggingAnimate);
	const { windowSize } = useWindowSize();
	const { nodeRefs, setNodeRef } = useNodeRefs();
	const { selectionOverlayRefs, setSelectionOverlayRef } = useSelectionOverlayRefs();
	const { lineAnchorsRefs, setLineAnchorsRef } = useLineAnchorsRefs();

	const { handleSelectionRectPointerDown, handleSelectionRectPointerMove } =
		useSelectionRect(nodeRefs);
	const { handleNodeCreationPointerDown, handleNodeCreationPointerMove } = useNodeCreation();

	const contextValue: CanvasContext = React.useMemo(
		() => ({
			stageRef,
			selectionOverlayRefs,
			nodeRefs,
			setSelectionOverlayRef,
			setNodeRef,
			lineAnchorsRefs,
			setLineAnchorsRef,
		}),
		[stageRef, selectionOverlayRefs]
	);

	return (
		<div ref={elementRef as React.RefObject<HTMLDivElement>} className='outline-none' tabIndex={0} onKeyDown={handleHotkeys}>
			<Dots />
			<CanvasContext.Provider value={contextValue}>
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
				<CanvasMainToolbar />
			</CanvasContext.Provider>
		</div>
	);
}
