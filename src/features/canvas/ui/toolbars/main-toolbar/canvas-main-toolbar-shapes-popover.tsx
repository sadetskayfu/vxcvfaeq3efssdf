import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { boardStore } from '@/features/canvas/model/board';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';
import { CanvasMainToolbarMenuButton } from './canvas-main-toolbar-menu-button';

export function CanvasMainToolbarShapesPopover() {
	const [open, setOpen] = useAtom(boardStore.shapesPopoverOpen);
	const [mode] = useAtom(boardStore.modeAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);

	return (
		<Popover.Root
			open={open}
			onOpenChange={open => {
				if (open) {
					toggleMode('rectangle-creation', false)
				} 
				setOpen(open);
			}}
		>
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				side="top"
				content={
					<React.Fragment>
						Shapes <Key content="F" />
					</React.Fragment>
				}
			>
				<Popover.Trigger
					aria-label="Shapes"
					aria-keyshortcuts="f"
					render={
						<Button color={open ? 'accent' : 'secondary'} variant={open ? 'ghost' : 'clear'} iconButton />
					}
				>
					<Icon.Shapes />
				</Popover.Trigger>
			</Tooltip>
			<Popover.Popup className="w-50 p-2" side="bottom" animation='from-right' sideOffset={10} initialFocus={false} >
				<CanvasMainToolbarMenuButton
					hotkey="1"
					pressed={mode === 'rectangle-creation'}
					onClick={() => toggleMode('rectangle-creation', false)}
				>
					<Icon.Square />
					Rectangle
				</CanvasMainToolbarMenuButton>
				<CanvasMainToolbarMenuButton
					hotkey="2"
					pressed={mode === 'ellipse-creation'}
					onClick={() => toggleMode('ellipse-creation', false)}
				>
					<Icon.Circle />
					Oval
				</CanvasMainToolbarMenuButton>
			</Popover.Popup>
		</Popover.Root>
	);
}
