import * as React from 'react';
import { useAtomValue } from 'jotai';
import { getRelativeTimeLabel } from '@/shared/helpers';
import { useTranslation } from '@/shared/lib/translation';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { myBoardsStore } from '../../model';
import { Item } from './item';

export const ItemList = React.memo(function ItemList() {
	const boards = useAtomValue(myBoardsStore.getSortedBoardsByLastOpen);
	const activeBoardId = useAtomValue(myBoardsStore.activeBoardIdAtom);

	const { language } = useTranslation();

	return (
		<ScrollArea.Root className="max-h-50 min-h-0 flex flex-col">
			<ScrollArea.Viewport overflowShadow>
				<ScrollArea.Content variablePadding>
					{boards.map(board => (
						<Item
							key={board.id}
							id={board.id}
							name={board.name}
							lastOpened={getRelativeTimeLabel(board.lastOpened, language, 7)}
							active={board.id === activeBoardId}
							deleteDisabled={boards.length === 1}
						/>
					))}
				</ScrollArea.Content>
			</ScrollArea.Viewport>
			<ScrollArea.Scrollbar />
		</ScrollArea.Root>
	);
});
