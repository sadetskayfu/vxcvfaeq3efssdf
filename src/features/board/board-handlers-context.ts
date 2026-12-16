import * as React from 'react';
import { useContext } from '@/shared/hooks/use-context';
import type { SnappingController } from './modules/snapping';

export type BoardHandlersContext = {
	handleFigureDrop: (event: React.DragEvent<Element>) => void;
	snappingController: SnappingController;
};

export const BoardHandlersContext = React.createContext<BoardHandlersContext | undefined>(
	undefined
);

export function useBoardHandlersContext() {
	return useContext(BoardHandlersContext, 'BoardHandlersContext is missing');
}
