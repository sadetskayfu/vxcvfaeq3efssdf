import * as React from 'react';
import { useContext } from '@/shared/hooks/use-context';
import type Konva from 'konva';
import type { SnappingController } from './modules/snapping';

export type BoardHandlersContext = {
	zoomIn: () => void;
	zoomOut: () => void;
	zoomReset: () => void;
	handleStageDragPointerDown: (event: Konva.KonvaEventObject<PointerEvent>) => void;
	handleFigureDrop: (event: React.DragEvent<Element>) => void;
	snappingController: SnappingController
};

export const BoardHandlersContext = React.createContext<BoardHandlersContext | undefined>(
	undefined
);

export function useBoardHandlersContext() {
	return useContext(BoardHandlersContext, 'BoardHandlersContext is missing');
}
