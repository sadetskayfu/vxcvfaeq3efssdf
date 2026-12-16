import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { BOARD_SHORTCUTS } from '@/features/board/board-shortcuts';
import { useFigureSvgDataUrls } from '@/features/board/hooks/use-figure-svg-data-urls';
import { FIGURE_TYPE_VALUES } from '@/features/board/model/nodes';
import { boardStore } from '@/features/board/store/board';
import { nodeCreationStore } from '@/features/board/store/node-creation';
import { useTranslation } from '@/shared/lib/translation';
import { TOKENS } from '@/shared/tokens';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Popover } from '@/shared/ui/popover';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Tooltip } from '@/shared/ui/tooltip';
import { BoardToolbarFigureButton } from '../shared/board-toolber-figure-button';

export function DesktopBoardToolbarFiguresPopover({
	anchorRef,
}: {
	anchorRef?: React.RefObject<HTMLDivElement | null>;
}) {
	const isOpen = useAtomValue(boardStore.isBoardToolbarPopoverOpen('figures'));
	const boardMode = useAtomValue(boardStore.boardModeAtom);
	const toggleBoardMode = useSetAtom(boardStore.toggleBoardMode);
	const setOpenedPopover = useSetAtom(boardStore.openedBoardToolbarPopoverAtom);

	const isActive = isOpen || boardMode === 'figure-creation';

	const { t } = useTranslation();

	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={open => {
				if (open) {
					toggleBoardMode('figure-creation');
				}

				setOpenedPopover(open ? 'figures' : null);
			}}
		>
			<Tooltip
				className="flex items-center gap-x-2 pr-1"
				side="right"
				content={
					<React.Fragment>
						{t('Shapes')}{' '}
						<Key content={BOARD_SHORTCUTS['rectangle-creation'].displayKeyshortcuts} />
					</React.Fragment>
				}
			>
				<Popover.Trigger
					aria-label={t('Shapes')}
					aria-keyshortcuts={BOARD_SHORTCUTS['rectangle-creation'].ariaKeyshortcuts}
					render={
						<Button
							color={isActive ? 'accent' : 'secondary'}
							variant={isActive ? 'ghost' : 'clear'}
							iconButton
						/>
					}
				>
					<Icon.Shapes />
				</Popover.Trigger>
			</Tooltip>
			<Popover.Popup anchor={anchorRef} side="right" align="start" className="p-2">
				<ScrollArea.Root className="h-163 max-h-[calc(100vh-1.25rem)]">
					<ScrollArea.Viewport overflowShadow>
						<ScrollArea.Content className="p-2 pr-8">
							<FigureList />
						</ScrollArea.Content>
					</ScrollArea.Viewport>
					<ScrollArea.Scrollbar allwaysVisible />
				</ScrollArea.Root>
			</Popover.Popup>
		</Popover.Root>
	);
}

function FigureList() {
	const creationFigureType = useAtomValue(nodeCreationStore.creationFigureTypeAtom);
	const setCreationFigureType = useSetAtom(nodeCreationStore.creationFigureTypeAtom);
	const setDraggableFigureType = useSetAtom(nodeCreationStore.draggableFigureTypeAtom);

	const { t } = useTranslation();

	const figureSvgDataUrls = useFigureSvgDataUrls({
		width: 300,
		height: 300,
		fill: TOKENS.Colors.Neutral_400,
	});

	return (
		<div className="grid grid-cols-3 gap-2">
			{FIGURE_TYPE_VALUES.map((figure, index) => (
				<BoardToolbarFigureButton
					key={figure}
					src={figureSvgDataUrls[figure]}
					label={`${t('Shape')} ${index}`}
					figureType={figure}
					pressed={creationFigureType === figure}
					setCreationFigureType={setCreationFigureType}
					setDraggableFigureType={setDraggableFigureType}
				/>
			))}
		</div>
	);
}
