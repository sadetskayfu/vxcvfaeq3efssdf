import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';
import { boardStore } from '../../model';
import { BoardToolbarMenuButton } from './board-toolbar-menu-button';
import { isShapeMode } from '../../helpers/is-shape-mode';

export function BoardToolbarShapesPopover({
	anchorRef,
}: {
	anchorRef: React.RefObject<HTMLDivElement | null>;
}) {
	const isOpen = useAtomValue(boardStore.isPopoverOpen('shapes'));
	const setOpenedPopover = useSetAtom(boardStore.openedPopoverAtom);
	const mode = useAtomValue(boardStore.modeAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);
	const lastSelectedMode = useAtomValue(boardStore.lastSelectedShapeMode);

	const isTriggerActive = isOpen || isShapeMode(mode)

	const { t } = useTranslation();

	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={open => {
				if (open) {
					toggleMode(lastSelectedMode, false);
				}

				setOpenedPopover(open ? 'shapes' : null);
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
			<Popover.Popup
				anchor={anchorRef}
				className="w-70 p-3 flex flex-col gap-y-1"
				side="right"
				align="start"
			>
				<BoardToolbarMenuButton
					hotkey="R"
					pressed={mode === 'rectangle'}
					onClick={() => toggleMode('rectangle', false)}
				>
					<Icon.Square />
					{t('Rectangle')}
				</BoardToolbarMenuButton>
				<BoardToolbarMenuButton
					hotkey="O"
					pressed={mode === 'ellipse'}
					onClick={() => toggleMode('ellipse', false)}
				>
					<Icon.Circle />
					{t('Ellipse')}
				</BoardToolbarMenuButton>
			</Popover.Popup>
		</Popover.Root>
	);
}
