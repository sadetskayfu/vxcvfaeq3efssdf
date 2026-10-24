import * as React from 'react';
import { useContext } from '@/shared/hooks/use-context';
import type { Position, Rect } from './types';
import type Konva from 'konva';

export type BoardContext = {
	rootRef: React.RefObject<HTMLElement | null>;
	stageRef: React.RefObject<Konva.Stage | null>;
	nodesLayerRef: React.RefObject<Konva.Layer | null>
	transformerRef: React.RefObject<Konva.Transformer | null>;
	editableRef: React.RefObject<HTMLDivElement | null>
	selectionOverlayRefs: React.RefObject<Map<string, Konva.Node>>;
	setSelectionOverlayRef: (nodeId: string, node: Konva.Node | null) => void;
	nodeRefs: React.RefObject<Map<string, Konva.Node>>;
	setNodeRef: (nodeId: string, node: Konva.Node | null) => void;
	invertPointToStage: (point: Position) => Position;
	invertPointToViewport: (point: Position) => Position;
	getAbsoluteRect: (clientRect: Rect) => Rect;
	paste: () => Promise<void>
	handleZoomIn: () => void;
	handleZoomOut: () => void;
	handleStageDragPointerDown: (event: Konva.KonvaEventObject<PointerEvent>) => void;
	isEditableElement: (element: EventTarget | null) => boolean
	handleExportAsImage: () => void
	handleExportAsPdf: () => void
	handleFigureDrop: (event: React.DragEvent) => void
};

export const BoardContext = React.createContext<BoardContext | undefined>(undefined);

export function useBoardContext() {
	return useContext(BoardContext, 'BoardContext is missing');
}
