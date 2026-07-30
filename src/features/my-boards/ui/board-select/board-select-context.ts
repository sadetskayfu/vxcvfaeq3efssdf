import * as React from 'react';
import { useContext } from '@/shared/hooks/use-context';

export type BoardSelectContext = {
	boardIdRef: React.RefObject<string | null>;
	initialBoardNameRef: React.RefObject<string | null>;
    handleRename: (boardId: string, initialBoardName: string) => void
    handleDelete: (boardId: string, boardName: string) => void
    handleDuplicate: (referenceBoardId: string, initialBoardName: string) => void
    closeRootDialog: () => void
};

export const BoardSelectContext = React.createContext<BoardSelectContext | undefined>(undefined);

export function useBoardSelectContext() {
	return useContext(BoardSelectContext, 'BoardSelectContext is missing');
}
