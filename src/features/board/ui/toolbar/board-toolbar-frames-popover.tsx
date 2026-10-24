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
import { FrameCategoryIcon, FRAMES_BY_CATEGORIES } from '../../modules/frame-presets';
import { nodeCreationStore } from '../../modules/node-creation';
import { BoardToolbarMenuButton } from './board-toolbar-menu-button';
import type { FrameCategory } from '../../modules/frame-presets';

export function BoardToolbarFramesPopover({
	anchorRef,
}: {
	anchorRef: React.RefObject<HTMLDivElement | null>;
}) {
	const isOpen = useAtomValue(boardStore.isPopoverOpen('frames'));
	const setOpenedPopover = useSetAtom(boardStore.openedPopoverAtom);
	const mode = useAtomValue(boardStore.modeAtom);
	const [creationFrameKey, setCreationFrameKey] = useAtom(nodeCreationStore.creationFrameKeyAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);

	const { t } = useTranslation();

	const isTriggerActive = isOpen || mode === 'frame-creation';

	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={open => {
				if (open) {
					toggleMode('frame-creation', false);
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
			<Popover.Popup anchor={anchorRef} className="pr-3 py-3" side="right" align="start">
				<ScrollArea.Root className="max-h-150 min-h-0 flex flex-col">
					<ScrollArea.Viewport>
						<ScrollArea.Content className="flex flex-col gap-y-5 p-3 pr-7">
							{Object.keys(FRAMES_BY_CATEGORIES).map(category => (
								<div className="flex flex-col gap-y-2">
									<div className="flex items-center gap-x-2 text-white font-bold">
										<FrameCategoryIcon className="text-2xl" category={category as FrameCategory} />
										{category}
									</div>
									<div className="flex flex-col gap-y-1">
										{FRAMES_BY_CATEGORIES[category as FrameCategory].map(frame => (
											<BoardToolbarMenuButton
												key={frame.key}
												pressed={creationFrameKey === frame.key}
												onClick={() => setCreationFrameKey(frame.key)}
											>
												<Icon.Rectangle size={20} width={frame.width} height={frame.height} />
												{frame.label}
												<span className="ml-auto text-sm text-neutral-500">
													{frame.width}
													{'\u00D7'}
													{frame.height}&nbsp;{frame.unit}
												</span>
											</BoardToolbarMenuButton>
										))}
									</div>
								</div>
							))}
						</ScrollArea.Content>
					</ScrollArea.Viewport>
					<ScrollArea.Scrollbar allwaysVisible />
				</ScrollArea.Root>
			</Popover.Popup>
		</Popover.Root>
	);
}
