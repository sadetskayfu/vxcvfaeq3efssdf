import * as React from 'react';
import { useElementFocus } from '@/shared/hooks/use-element-focus';
import { useBackgroundDrag, useZoom, ZoomToolbar } from './background';
import { BoardToolbar, useHotkeys } from './board';
import { CanvasContext } from './canvas-context';
import { MainStage } from './main-stage';
import { NodeCustomizationToolbar } from './node-customization';
import { useSelectionOverlayRefs } from './node-selection';
import { useNodeRefs } from './nodes';
import { UnzoomedStage } from './unzoomed-stage';
import type { Position, Rect } from './types';
import type Konva from 'konva';

export function Canvas() {
	const stageRef = React.useRef<Konva.Stage>(null);
	const transformerRef = React.useRef<Konva.Transformer>(null);

	const { elementRef: rootRef } = useElementFocus(true);
	const { handleHotkeys } = useHotkeys();
	const { nodeRefs, setNodeRef } = useNodeRefs();
	const { selectionOverlayRefs, setSelectionOverlayRef } = useSelectionOverlayRefs();
	const { handleBackgroundDragPointerDown, stopBackgroundDragAnimate } = useBackgroundDrag();
	const { handleZoomWheel, handleZoomIn, handleZoomOut } = useZoom(
		stageRef,
		stopBackgroundDragAnimate
	);

	const invertPointToStage = React.useCallback(
		(point: Position) => {
			const invertedPoint = stageRef.current?.getAbsoluteTransform().copy().invert().point(point);

			return invertedPoint || point;
		},
		[stageRef]
	);

	const invertPointToViewport = React.useCallback(
		(point: Position) => {
			const invertedPoint = stageRef.current?.getAbsoluteTransform().copy().point(point);

			return invertedPoint || point;
		},
		[stageRef]
	);

	const getAbsoluteRect = React.useCallback(
		(clientRect: Rect) => {
			const topLeft = invertPointToStage({ x: clientRect.x, y: clientRect.y });
			const bottomRight = invertPointToStage({
				x: clientRect.x + clientRect.width,
				y: clientRect.y + clientRect.height,
			});

			return {
				x: topLeft.x,
				y: topLeft.y,
				width: bottomRight.x - topLeft.x,
				height: bottomRight.y - topLeft.y,
			};
		},
		[invertPointToStage]
	);

	const contextValue: CanvasContext = React.useMemo(
		() => ({
			rootRef,
			stageRef,
			transformerRef,
			selectionOverlayRefs,
			nodeRefs,
			setSelectionOverlayRef,
			setNodeRef,
			invertPointToStage,
			invertPointToViewport,
			getAbsoluteRect,
			handleZoomWheel,
			handleZoomIn,
			handleZoomOut,
			handleBackgroundDragPointerDown,
		}),
		[handleZoomWheel, handleZoomIn, handleZoomOut]
	);

	return (
		<div
			ref={rootRef as React.RefObject<HTMLDivElement>}
			className="outline-none"
			tabIndex={0}
			onKeyDownCapture={handleHotkeys}
		>
			<CanvasContext.Provider value={contextValue}>
				<MainStage />
				<UnzoomedStage />
				<BoardToolbar />
				<NodeCustomizationToolbar />
				<ZoomToolbar />
			</CanvasContext.Provider>
		</div>
	);
}
