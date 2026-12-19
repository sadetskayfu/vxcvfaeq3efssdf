import * as React from 'react';
import { useContext } from '@/shared/hooks/use-context';
import type { Point, Rect } from './types';
import type Konva from 'konva';

export type BoardContext = {
	boardRef: React.RefObject<HTMLDivElement | null>;
	stageRef: React.RefObject<Konva.Stage | null>;
	nodesLayerRef: React.RefObject<Konva.Layer | null>;
	transformerRef: React.RefObject<Konva.Transformer | null>;
	textEditorRef: React.RefObject<HTMLDivElement | null>;
	nodeRefs: React.RefObject<Map<string, Konva.Node>>;
	setNodeRef: (nodeId: string, node: Konva.Node | null) => void;
	nodeSelectionOverlayRefs: React.RefObject<Map<string, Konva.Node>>;
	setNodeSelectionOverlayRef: (nodeId: string, node: Konva.Node | null) => void;
	invertPointToViewport: (point: Point) => Point;
	invertPointToStage: (point: Point) => Point;
	invertRectToStage: (clientRect: Rect) => Rect;
	zoomIn: () => void;
	zoomOut: () => void;
	zoomReset: () => void;
	handleStageDragPointerDown: (event: Konva.KonvaEventObject<PointerEvent>) => void;
	/** Остановить инерцию холста после панорамы (например, когда камеру двигает мини-карта). */
	stopStageDragAnimate: () => void;
};

export const BoardContext = React.createContext<BoardContext | undefined>(undefined);

export function useBoardContext() {
	return useContext(BoardContext, 'BoardContext is missing');
}
