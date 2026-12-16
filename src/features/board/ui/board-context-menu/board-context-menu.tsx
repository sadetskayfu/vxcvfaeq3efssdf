import * as React from 'react';
import { useAtomValue } from 'jotai';
import { ContextMenu } from '@/shared/ui/context-menu';
import { useIsPointerEventsDisabled } from '../../hooks/use-is-pointer-events-disabled';
import { boardStore } from '../../store/board';
import { stageStore } from '../../store/stage';
import { BoardContextMenuBoardContent } from './board-context-menu-board-content';
import { BoardContextMenuNodesContent } from './board-context-menu-nodes-content';

export function BoardContextMenu({ children, render }: ContextMenu.Trigger.Props) {
	const [isOpen, setIsOpen] = React.useState<boolean>(false);
	const contentType = useAtomValue(boardStore.boardContextMenuContetTypeAtom);
	const isStageWasDragged = useAtomValue(stageStore.isStageWasDraggedAtom);
	const isPointerEventDisabled = useIsPointerEventsDisabled();

	return (
		<ContextMenu.Root
			open={isOpen}
			onOpenChange={open => setIsOpen(open && !isStageWasDragged && !isPointerEventDisabled)}
		>
			<ContextMenu.Trigger render={render}>{children}</ContextMenu.Trigger>
			<ContextMenu.Popup className="p-3">
				{contentType === 'board' && <BoardContextMenuBoardContent />}
				{contentType === 'nodes' && <BoardContextMenuNodesContent />}
			</ContextMenu.Popup>
		</ContextMenu.Root>
	);
}
