import React from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { ContextMenu } from '@/shared/ui/context-menu';
import { boardStore } from '../../model';
import { panStore } from '../../modules/pan';
import { BoardItemList } from './board-item-list';
import { NodesItemList } from './nodes-item-list';

export function BoardContextMenu({ children }: { children?: React.ReactNode }) {
	const [isOpen, setIsOpen] = useAtom(boardStore.isOpenContextMenuAtom);
	const openedContextMenu = useAtomValue(boardStore.openedContextMenuAtom);
	const hasStageDragged = useAtomValue(panStore.hasStageDraggedAtom);

	return (
		<ContextMenu.Root open={isOpen} onOpenChange={open => setIsOpen(open && !hasStageDragged)}>
			<ContextMenu.Trigger>{children}</ContextMenu.Trigger>
			<ContextMenu.Popup className="p-2">
				{openedContextMenu === 'board' && <BoardItemList />}
				{openedContextMenu === 'nodes' && <NodesItemList />}
			</ContextMenu.Popup>
		</ContextMenu.Root>
	);
}
