import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';
import { boardStore } from '../../model';
import { BoardToolbarMenuButton } from './board-toolbar-menu-button';

export function BoardToolbarLinesPopover({
	anchorRef,
}: {
	anchorRef: React.RefObject<HTMLDivElement | null>;
}) {
	const isOpen = useAtomValue(boardStore.isPopoverOpen('lines'));
	const setOpenedPopover = useSetAtom(boardStore.openedPopoverAtom);
	const [mode] = useAtom(boardStore.modeAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);

	const isTriggerActive = isOpen || mode === 'line-creation' || mode === 'arrow-creation';

	const { t } = useTranslation();

	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={open => {
				if (open) {
					toggleMode('line-creation', false);
				}

				setOpenedPopover(open ? 'lines' : null);
			}}
		>
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				side="right"
				content={
					<React.Fragment>
						{t('Lines')} <Key content="S" />
					</React.Fragment>
				}
			>
				<Popover.Trigger
					aria-label={t('Lines')}
					aria-keyshortcuts="S"
					render={
						<Button
							color={isTriggerActive ? 'accent' : 'secondary'}
							variant={isTriggerActive ? 'ghost' : 'clear'}
							iconButton
						/>
					}
				>
					<Icon.MoveUpRight />
				</Popover.Trigger>
			</Tooltip>
			<Popover.Popup
				anchor={anchorRef}
				className="w-70 p-3 flex flex-col gap-y-1"
				side="right"
				align="start"
			>
				<BoardToolbarMenuButton
					hotkey="S"
					pressed={mode === 'line-creation'}
					onClick={() => toggleMode('line-creation', false)}
				>
					<Icon.Minus className="-rotate-45" />
					{t('Line')}
				</BoardToolbarMenuButton>
				<BoardToolbarMenuButton
					pressed={mode === 'arrow-creation'}
					onClick={() => toggleMode('arrow-creation', false)}
				>
					<Icon.MoveUpRight />
					{t('Arrow')}
				</BoardToolbarMenuButton>
			</Popover.Popup>
		</Popover.Root>
	);
}
