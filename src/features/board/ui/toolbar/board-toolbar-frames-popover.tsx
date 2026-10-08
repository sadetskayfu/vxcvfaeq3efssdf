import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';
import { isFrameMode } from '../../helpers/is-frame-mode';
import { boardStore } from '../../model';
import { FRAME_RATIO_KEYS } from '../../modules/nodes';
import { BoardToolbarMenuButton } from './board-toolbar-menu-button';

export function BoardToolbarFramesPopover({
	anchorRef,
}: {
	anchorRef: React.RefObject<HTMLDivElement | null>;
}) {
	const isOpen = useAtomValue(boardStore.isPopoverOpen('frames'));
	const setOpenedPopover = useSetAtom(boardStore.openedPopoverAtom);
	const mode = useAtomValue(boardStore.modeAtom);
	const lastSelectedMode = useAtomValue(boardStore.lastSelectedFrameModeAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);

	const { t } = useTranslation();

	const isTriggerActive = isOpen || isFrameMode(mode);

	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={open => {
				if (open) {
					toggleMode(lastSelectedMode, false);
				}

				setOpenedPopover(open ? 'frames' : null);
			}}
		>
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				side="right"
				content={
					<React.Fragment>
						{t('Frames')} <Key content="F" />
					</React.Fragment>
				}
			>
				<Popover.Trigger
					aria-label={t('Frames')}
					aria-keyshortcuts="F"
					render={
						<Button
							color={isTriggerActive ? 'accent' : 'secondary'}
							variant={isTriggerActive ? 'ghost' : 'clear'}
							iconButton
						/>
					}
				>
					<Icon.Frame />
				</Popover.Trigger>
			</Tooltip>
			<Popover.Popup
				anchor={anchorRef}
				className="w-70 p-3 flex flex-col gap-y-1"
				side="right"
				align="start"
			>
				{FRAME_RATIO_KEYS.map(ratio => (
					<BoardToolbarMenuButton
						key={ratio}
						pressed={mode === ratio}
						onClick={() => toggleMode(ratio, false)}
						className='justify-center'
					>
						{ratio}
					</BoardToolbarMenuButton>
				))}
			</Popover.Popup>
		</Popover.Root>
	);
}
