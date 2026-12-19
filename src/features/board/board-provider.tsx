import * as React from 'react';
import { useElementFocus } from '@/shared/hooks/use-element-focus';
import { useElementRefs } from '@/shared/hooks/use-element-refs';
import { BoardContext } from './board-context';
import { useStageDrag } from './hooks/use-stage-drag';
import { useZoom } from './hooks/use-zoom';
import type { Point, Rect } from './types';
import type Konva from 'konva';

export function BoardProvider({ children }: { children: React.ReactNode }) {
	const boardRef = React.useRef<HTMLDivElement | null>(null);
	const stageRef = React.useRef<Konva.Stage>(null);
	const nodesLayerRef = React.useRef<Konva.Layer>(null);
	const transformerRef = React.useRef<Konva.Transformer>(null);
	const textEditorRef = React.useRef<HTMLDivElement>(null);

	const { elementRefs: nodeRefs, setElementRef: setNodeRef } = useElementRefs<Konva.Node>();
	const { elementRefs: nodeSelectionOverlayRefs, setElementRef: setNodeSelectionOverlayRef } =
		useElementRefs<Konva.Node>();

	useElementFocus(boardRef, true);

	const { handleStageDragPointerDown, stopStageDragAnimate } = useStageDrag();
	const { zoomIn, zoomOut, zoomReset } = useZoom({
		onZoomStart: stopStageDragAnimate,
		stageRef,
		textEditorRef,
	});

	const invertPointToStage = React.useCallback(
		(point: Point) => {
			const invertedPoint = stageRef.current?.getAbsoluteTransform().copy().invert().point(point);

			return invertedPoint || point;
		},
		[stageRef]
	);

	const invertPointToViewport = React.useCallback(
		(point: Point) => {
			const invertedPoint = stageRef.current?.getAbsoluteTransform().copy().point(point);

			return invertedPoint || point;
		},
		[stageRef]
	);

	const invertRectToStage = React.useCallback(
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

	const contextValue: BoardContext = React.useMemo(
		() => ({
			boardRef,
			stageRef,
			nodesLayerRef,
			transformerRef,
			textEditorRef,
			nodeRefs,
			nodeSelectionOverlayRefs,
			setNodeRef,
			setNodeSelectionOverlayRef,
			invertPointToStage,
			invertPointToViewport,
			invertRectToStage,
			handleStageDragPointerDown,
			stopStageDragAnimate,
			zoomIn,
			zoomOut,
			zoomReset,
		}),
		[
			invertPointToStage,
			invertPointToViewport,
			invertRectToStage,
			zoomIn,
			zoomOut,
			zoomReset,
			handleStageDragPointerDown,
			stopStageDragAnimate,
		]
	);

	return <BoardContext.Provider value={contextValue}>{children}</BoardContext.Provider>;
}
