import * as React from 'react';
import { useElementFocus } from '@/shared/hooks/use-element-focus';
import { useTranslation } from '@/shared/lib/translation';
import { BoardContext } from './board-context';
import { useHotkeys, useImageAssets, usePaste } from './model';
import { useExportAsImage, useExportAsPdf } from './modules/export';
import { useSelectionOverlayRefs } from './modules/node-selection';
import { useNodeRectsUpdate, useNodeRefs } from './modules/nodes';
import { useStageDrag } from './modules/pan';
import { useZoom, ZoomToolbar } from './modules/zoom';
import {
	Overlay,
	BoardContextMenu,
	BoardMainMenu,
	BoardToolbar,
	MainStage,
	NodesEditableText,
	NodesToolbar,
	UnzoomedStage,
} from './ui';
import type { Position, Rect } from './types';
import type Konva from 'konva';
import { useFigureDrop } from './modules/node-creation';

export const Board = React.memo(function Board() {
	const stageRef = React.useRef<Konva.Stage>(null);
	const nodesLayerRef = React.useRef<Konva.Layer>(null);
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
	const paste = usePaste();
	const { handleHotkeys } = useHotkeys(paste);
	const { nodeRefs, setNodeRef } = useNodeRefs();
	const { selectionOverlayRefs, setSelectionOverlayRef } = useSelectionOverlayRefs();
	const { handleStageDragPointerDown, stopStageDragAnimate } = useStageDrag();
	const { handleZoomIn, handleZoomOut } = useZoom({
		stageRef,
		isEditableElement,
		onZoomStart: stopStageDragAnimate,
	});
	const { handleExportAsImage } = useExportAsImage(nodesLayerRef);
	const { handleExportAsPdf } = useExportAsPdf(nodesLayerRef);
	const { handleFigureDrop } = useFigureDrop(stageRef)

	useImageAssets();
	useNodeRectsUpdate({ nodeRefs });

	const contextValue: BoardContext = React.useMemo(
		() => ({
			rootRef,
			stageRef,
			nodesLayerRef,
			transformerRef,
			editableRef,
			selectionOverlayRefs,
			nodeRefs,
			setSelectionOverlayRef,
			setNodeRef,
			invertPointToStage,
			invertPointToViewport,
			getAbsoluteRect,
			paste,
			handleZoomIn,
			handleZoomOut,
			handleStageDragPointerDown,
			handleExportAsImage,
			handleExportAsPdf,
			handleFigureDrop,
			isEditableElement,
		}),
		[
			handleZoomIn,
			handleZoomOut,
			handleStageDragPointerDown,
			handleExportAsImage,
			handleExportAsPdf,
			handleFigureDrop,
		]
	);

	return (
		<div
			ref={rootRef as React.RefObject<HTMLDivElement>}
			aria-label={t('Board')}
			tabIndex={0}
			onKeyDown={handleHotkeys}
		>
			<BoardContext.Provider value={contextValue}>
				<BoardContextMenu render={<Overlay />}>
					<MainStage />
				</BoardContextMenu>

				<UnzoomedStage />
				<NodesEditableText />

				{/* Toolbars */}

				<BoardToolbar />
				<NodesToolbar />
				<ZoomToolbar />
				<BoardMainMenu />
			</BoardContext.Provider>
		</div>
	);
});
