import * as React from 'react';
import { Layer, Stage } from 'react-konva';
import { useElementFocus } from '@/shared/hooks/use-element-focus';
import { Dots } from './background';
import { BoardToolbar } from './board';
import { CanvasContext } from './canvas-context';
import { useWindowSize } from './hooks/use-window-size';
import { useHotkeys } from './hotkeys/use-hotkeys';
import { useLineAnchorsRefs } from './line-anchors';
import { MainStage } from './main-stage';
import { SelectionRect, useSelectionOverlayRefs } from './node-selection';
import { useNodeRefs } from './nodes';
import type { Position, Rect } from './types';
import type Konva from 'konva';

export function Canvas() {
	const stageRef = React.useRef<Konva.Stage>(null);
	const transformerRef = React.useRef<Konva.Transformer>(null);

	const { elementRef } = useElementFocus(true);
	const { handleHotkeys } = useHotkeys();
	const { windowSize } = useWindowSize();
	const { nodeRefs, setNodeRef } = useNodeRefs();
	const { selectionOverlayRefs, setSelectionOverlayRef } = useSelectionOverlayRefs();
	const { lineAnchorsRefs, setLineAnchorsRef } = useLineAnchorsRefs();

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
			stageRef,
			transformerRef,
			selectionOverlayRefs,
			nodeRefs,
			setSelectionOverlayRef,
			setNodeRef,
			lineAnchorsRefs,
			setLineAnchorsRef,
			invertPointToStage,
			invertPointToViewport,
			getAbsoluteRect,
		}),
		[]
	);

	return (
		<div
			ref={elementRef as React.RefObject<HTMLDivElement>}
			className="outline-none"
			tabIndex={0}
			onKeyDown={handleHotkeys}
		>
			<Dots />
			<CanvasContext.Provider value={contextValue}>
				<MainStage />
				<Stage
					width={windowSize.width}
					height={windowSize.height}
					style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
				>
					<Layer listening={false}>
						<SelectionRect />
					</Layer>
				</Stage>
				<BoardToolbar />
			</CanvasContext.Provider>
		</div>
	);
}
