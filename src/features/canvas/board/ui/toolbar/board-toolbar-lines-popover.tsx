import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';
import { boardStore } from '../../model';
import { BoardToolbarMenuButton } from './board-toolbar-menu-button';

export function BoardToolbarLinesPopover() {
	const [open, setOpen] = useAtom(boardStore.linesPopoverOpen);
	const [mode] = useAtom(boardStore.modeAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);

	return (
		<Popover.Root
			open={open}
			onOpenChange={open => {
				if (open) {
					toggleMode('line-creation', false);
				}

				setOpen(open);
			}}
		>
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				side="top"
				content={
					<React.Fragment>
						Lines <Key content="Q" />
					</React.Fragment>
				}
			>
				<Popover.Trigger
					aria-label="Lines"
					aria-keyshortcuts="qs"
					render={
						<Button
							color={open ? 'accent' : 'secondary'}
							variant={open ? 'ghost' : 'clear'}
							iconButton
						/>
					}
				>
					<Icon.MoveUpRight />
				</Popover.Trigger>
			</Tooltip>
			<Popover.Popup
				className="w-50 p-2"
				side="bottom"
				animation="from-right"
				sideOffset={10}
				initialFocus={false}
			>
				<BoardToolbarMenuButton
					hotkey="1"
					pressed={mode === 'line-creation'}
					onClick={() => toggleMode('line-creation', false)}
				>
					<Icon.Minus className="-rotate-45" />
					Line
				</BoardToolbarMenuButton>
				<BoardToolbarMenuButton
					hotkey="2"
					pressed={mode === 'arrow-creation'}
					onClick={() => toggleMode('arrow-creation', false)}
				>
					<Icon.MoveUpRight />
					Arrow
				</BoardToolbarMenuButton>
			</Popover.Popup>
		</Popover.Root>
	);
}
