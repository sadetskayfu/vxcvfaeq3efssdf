import * as React from 'react';
import { useElementFocus } from '@/shared/hooks/use-element-focus';
import { BoardContext } from './board-context';
import { useNodeRefs } from './hooks/use-node-refs';
import { useNodeSelectionOverlayRefs } from './hooks/use-node-selection-overlay-refs';
import type { Point, Rect } from './types';
import type Konva from 'konva';

export function BoardProvider({ children }: { children: React.ReactNode }) {
	const boardRef = React.useRef<HTMLDivElement | null>(null);
	const stageRef = React.useRef<Konva.Stage>(null);
	const nodesLayerRef = React.useRef<Konva.Layer>(null);
	const transformerRef = React.useRef<Konva.Transformer>(null);
	const richTextEditorRef = React.useRef<HTMLDivElement>(null);
	const { nodeRefs, setNodeRef } = useNodeRefs();
	const { nodeSelectionOverlayRefs, setNodeSelectionOverlayRef } = useNodeSelectionOverlayRefs();

	useElementFocus(boardRef, true);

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
			richTextEditorRef,
			nodeRefs,
			nodeSelectionOverlayRefs,
			setNodeRef,
			setNodeSelectionOverlayRef,
			invertPointToStage,
			invertPointToViewport,
			invertRectToStage,
		}),
		[invertPointToStage, invertPointToViewport, invertRectToStage]
	);

	return <BoardContext.Provider value={contextValue}>{children}</BoardContext.Provider>;
}
