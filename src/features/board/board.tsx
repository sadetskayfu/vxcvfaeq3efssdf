import * as React from 'react';
import { useElementFocus } from '@/shared/hooks/use-element-focus';
import { useTranslation } from '@/shared/lib/translation';
import { BoardContext } from './board-context';
import { useHotkeys } from './model';
import { useBackgroundDrag, useZoom, ZoomToolbar } from './modules/background';
import { BoardMap, useContentBounds, usePanLimitSync } from './modules/map';
import { useSelectionOverlayRefs } from './modules/node-selection';
import { useNodeRefs } from './modules/nodes';
import {
	BoardContextMenu,
	BoardToolbar,
	MainStage,
	NodesEditableText,
	NodesToolbar,
	UnzoomedStage,
} from './ui';
import type { Position, Rect } from './types';
import type Konva from 'konva';

export const Board = React.memo(function Board() {
	const stageRef = React.useRef<Konva.Stage>(null);
	const transformerRef = React.useRef<Konva.Transformer>(null);
	const editableRef = React.useRef<HTMLDivElement>(null);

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

	const isEditableElement = React.useCallback((element: EventTarget | null) => {
		if (!element || !(element instanceof Node)) {
			return false;
		}

		return editableRef.current?.contains(element) ?? false;
	}, []);

	const { t } = useTranslation();
	const { elementRef: rootRef } = useElementFocus(true);
	const { handleHotkeys } = useHotkeys();
	const { nodeRefs, setNodeRef } = useNodeRefs();
	const { selectionOverlayRefs, setSelectionOverlayRef } = useSelectionOverlayRefs();
	const { handleBackgroundDragPointerDown, stopBackgroundDragAnimate } = useBackgroundDrag();
	const { handleZoomIn, handleZoomOut } = useZoom({
		stageRef,
		isEditableElement,
		onZoomStart: stopBackgroundDragAnimate,
	});

	useContentBounds({ nodeRefs });
	usePanLimitSync();

	const contextValue: BoardContext = React.useMemo(
		() => ({
			rootRef,
			stageRef,
			transformerRef,
			editableRef,
			selectionOverlayRefs,
			nodeRefs,
			setSelectionOverlayRef,
			setNodeRef,
			invertPointToStage,
			invertPointToViewport,
			getAbsoluteRect,
			handleZoomIn,
			handleZoomOut,
			handleBackgroundDragPointerDown,
			isEditableElement,
		}),
		[handleZoomIn, handleZoomOut]
	);

	return (
		<div
			ref={rootRef as React.RefObject<HTMLDivElement>}
			aria-label={t('Board')}
			tabIndex={0}
			onKeyDown={handleHotkeys}
		>
			<BoardContext.Provider value={contextValue}>
				<BoardContextMenu>
					<MainStage />
				</BoardContextMenu>

				<UnzoomedStage />
				<NodesEditableText />

				{/* Toolbars */}

				<BoardToolbar />
				<NodesToolbar />
				<ZoomToolbar />
				<BoardMap />
			</BoardContext.Provider>
		</div>
	);
});
