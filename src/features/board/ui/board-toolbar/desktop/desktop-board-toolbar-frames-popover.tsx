import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { BOARD_SHORTCUTS } from '@/features/board/board-shortcuts';
import { boardStore } from '@/features/board/store/board';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Popover } from '@/shared/ui/popover';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Tooltip } from '@/shared/ui/tooltip';
import { BoardToolbarFramePresetList } from '../shared/board-toolbar-frame-preset-list';

export function DesktopBoardToolbarFramesPopover({
	anchorRef,
}: {
	anchorRef?: React.RefObject<HTMLDivElement | null>;
}) {
	const isOpen = useAtomValue(boardStore.isBoardToolbarPopoverOpen('frames'));
	const boardMode = useAtomValue(boardStore.boardModeAtom);
	const toggleBoardMode = useSetAtom(boardStore.toggleBoardMode);
	const setOpenedPopover = useSetAtom(boardStore.openedBoardToolbarPopoverAtom);

	const isActive = isOpen || boardMode === 'frame-creation';

	const { t } = useTranslation();

	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={open => {
				if (open) {
					toggleBoardMode('frame-creation');
				}

				setOpenedPopover(open ? 'frames' : null);
			}}
		>
			<Tooltip
				className="flex items-center gap-x-2 pr-1"
				side="right"
				content={
					<React.Fragment>
						{t('Frames')} <Key content={BOARD_SHORTCUTS['frame-creation'].displayKeyshortcuts} />
					</React.Fragment>
				}
			>
				<Popover.Trigger
					aria-label={t('Frames')}
					aria-keyshortcuts={BOARD_SHORTCUTS['frame-creation'].ariaKeyshortcuts}
					render={
						<Button
							color={isActive ? 'accent' : 'secondary'}
							variant={isActive ? 'ghost' : 'clear'}
							iconButton
						/>
					}
				>
					<Icon.Frame />
				</Popover.Trigger>
			</Tooltip>
			<Popover.Popup anchor={anchorRef} side="right" align="start" className="p-2">
				<ScrollArea.Root className="h-163 max-h-[calc(100vh-1.25rem)]">
					<ScrollArea.Viewport overflowShadow>
						<ScrollArea.Content className="p-2 pr-8">
							<BoardToolbarFramePresetList />
						</ScrollArea.Content>
					</ScrollArea.Viewport>
					<ScrollArea.Scrollbar allwaysVisible />
				</ScrollArea.Root>
			</Popover.Popup>
		</Popover.Root>
	);
}
