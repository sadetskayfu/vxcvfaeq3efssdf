import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Popover } from '@/shared/ui/popover';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Tooltip } from '@/shared/ui/tooltip';
import { boardStore } from '../../model';
import { nodeCreationStore } from '../../modules/node-creation';
import { FIGURE_TYPE_VALUES, getFigureDataUrl } from '../../modules/nodes';
import { BoardToolbarMenuButton } from './board-toolbar-menu-button';

export function BoardToolbarFiguresPopover({
	anchorRef,
}: {
	anchorRef: React.RefObject<HTMLDivElement | null>;
}) {
	const isOpen = useAtomValue(boardStore.isPopoverOpen('figures'));
	const setOpenedPopover = useSetAtom(boardStore.openedPopoverAtom);
	const mode = useAtomValue(boardStore.modeAtom);
	const [subMode, setSubMode] = useAtom(boardStore.figureCreationSubModeAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);
	const setDraggableFigureType = useSetAtom(nodeCreationStore.draggableFigureTypeAtom);

	const isTriggerActive = isOpen || mode === 'figure-creation';

	const { t } = useTranslation();

	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={open => {
				if (open) {
					toggleMode('figure-creation', false);
				}
				setOpenedPopover(open ? 'figures' : null);
			}}
		>
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				side="right"
				content={
					<React.Fragment>
						{t('Shapes')} <Key content="R" />
					</React.Fragment>
				}
			>
				<Popover.Trigger
					aria-label={t('Shapes')}
					aria-keyshortcuts="R"
					render={
						<Button
							color={isTriggerActive ? 'accent' : 'secondary'}
							variant={isTriggerActive ? 'ghost' : 'clear'}
							iconButton
						/>
					}
				>
					<Icon.Shapes />
				</Popover.Trigger>
			</Tooltip>
			<Popover.Popup anchor={anchorRef} side="right" align="start" className="pr-3 py-3">
				<ScrollArea.Root className="max-h-150 min-h-0 flex flex-col">
					<ScrollArea.Viewport>
						<ScrollArea.Content className="p-3 pr-7 grid grid-cols-3 gap-2">
							{FIGURE_TYPE_VALUES.map(figure => (
								<BoardToolbarMenuButton
									key={figure}
									pressed={subMode === figure}
									onClick={() => setSubMode(figure)}
									className="w-15 h-15 p-3"
								>
									<img
										src={getFigureDataUrl(figure)}
										onDragStart={() => setDraggableFigureType(figure)}
										onDragEnd={() => setDraggableFigureType(null)}
										draggable="true"
										loading="lazy"
									/>
								</BoardToolbarMenuButton>
							))}
						</ScrollArea.Content>
					</ScrollArea.Viewport>
					<ScrollArea.Scrollbar allwaysVisible />
				</ScrollArea.Root>
			</Popover.Popup>
		</Popover.Root>
	);
}
