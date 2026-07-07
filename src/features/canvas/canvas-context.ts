import * as React from 'react';
import { useContext } from '@/shared/hooks/use-context';
import type { StageRefType } from './types';
import type Konva from 'konva';

export type CanvasContext = {
	stageRef: StageRefType;
	selectionOverlayRefs: React.RefObject<Map<string, Konva.Node>>;
	setSelectionOverlayRef: (nodeId: string, node: Konva.Node | null) => void;
	nodeRefs: React.RefObject<Map<string, Konva.Node>>;
	setNodeRef: (nodeId: string, node: Konva.Node | null) => void;
	lineAnchorsRefs: React.RefObject<Map<string, Konva.Node[]>>;
	setLineAnchorsRef: (nodeId: string, node: Konva.Node | null) => void;
};

export const CanvasContext = React.createContext<CanvasContext | undefined>(undefined);

export function useCanvasContext() {
	return useContext(CanvasContext, 'CanvasContext is missing');
}
