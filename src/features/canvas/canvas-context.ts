import * as React from 'react';
import { useContext } from '@/shared/hooks/use-context';
import type { Position, Rect } from './types';
import type Konva from 'konva';

export type CanvasContext = {
	stageRef: React.RefObject<Konva.Stage | null>;
	transformerRef: React.RefObject<Konva.Transformer | null>;
	selectionOverlayRefs: React.RefObject<Map<string, Konva.Node>>;
	setSelectionOverlayRef: (nodeId: string, node: Konva.Node | null) => void;
	nodeRefs: React.RefObject<Map<string, Konva.Node>>;
	setNodeRef: (nodeId: string, node: Konva.Node | null) => void;
	lineAnchorsRefs: React.RefObject<Map<string, Konva.Node[]>>;
	setLineAnchorsRef: (nodeId: string, node: Konva.Node | null) => void;
	invertPointToStage: (point: Position) => Position;
	invertPointToViewport: (point: Position) => Position;
	getAbsoluteRect: (clientRect: Rect) => Rect;
};

export const CanvasContext = React.createContext<CanvasContext | undefined>(undefined);

export function useCanvasContext() {
	return useContext(CanvasContext, 'CanvasContext is missing');
}
