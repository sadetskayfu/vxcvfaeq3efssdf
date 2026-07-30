import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useCanvasContext } from '@/features/canvas/canvas-context';
import { DrawingPresetPopover, drawingStore, EraserSizeSlider } from '@/features/canvas/drawing';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { Tooltip } from '@/shared/ui/tooltip';
import { boardStore } from '../../model';
import { BoardToolbarMenuButton } from './board-toolbar-menu-button';

export function BoardToolbarDrawingPopover({
	anchorRef,
}: {
	anchorRef: React.RefObject<HTMLDivElement | null>;
}) {
	const isOpen = useAtomValue(boardStore.isPopoverOpen('drawing'));
	const setOpenedPopover = useSetAtom(boardStore.openedPopoverAtom);
	const mode = useAtomValue(boardStore.modeAtom);
	const lastSelectedMode = useAtomValue(boardStore.lastSelectedDrawingMode);
	const presets = useAtomValue(drawingStore.drawingPresetsIndexList);
	const toggleMode = useSetAtom(boardStore.toggleMode);

	const popupRef = React.useRef<HTMLDivElement>(null);

	const { rootRef } = useCanvasContext();
	const { t } = useTranslation();

	const isTriggerActive =
		isOpen || mode === 'pen' || mode === 'eraser' || mode === 'precision-eraser';

	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={(open, event) => {
				if (event.reason === 'focus-out' && event.event instanceof FocusEvent) {
					if (event.event.relatedTarget === rootRef.current) {
						return;
					}
				}

				if (event.reason === 'outside-press') {
					if (event.event.target instanceof HTMLCanvasElement) {
						return;
					}
				}

				if (open) {
					toggleMode(lastSelectedMode, false);
				}

				setOpenedPopover(open ? 'drawing' : null);
			}}
		>
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				side="right"
				content={
					<React.Fragment>
						{t('Create freehand drawings')} <Key content="Q" />
					</React.Fragment>
				}
			>
				<Popover.Trigger
					aria-label={t('Create freehand drawings')}
					aria-keyshortcuts="Q"
					render={
						<Button
							color={isTriggerActive ? 'accent' : 'secondary'}
							variant={isTriggerActive ? 'ghost' : 'clear'}
							iconButton
						/>
					}
				>
					{mode === 'eraser' ||
					lastSelectedMode === 'eraser' ||
					mode === 'precision-eraser' ||
					lastSelectedMode === 'precision-eraser' ? (
						<Icon.Eraser />
					) : (
						<Icon.Pen />
					)}
				</Popover.Trigger>
			</Tooltip>
			<Popover.Popup
				ref={popupRef}
				anchor={anchorRef}
				className="w-70 p-3"
				side="right"
				align="start"
			>
				<div className="flex flex-col gap-y-1">
					<BoardToolbarMenuButton
						hotkey="Q"
						pressed={mode === 'pen'}
						onClick={() => toggleMode('pen', false)}
					>
						<Icon.Pen />
						{t('Pen')}
					</BoardToolbarMenuButton>
					<BoardToolbarMenuButton
						hotkey="E"
						pressed={mode === 'eraser'}
						onClick={() => toggleMode('eraser', false)}
					>
						<Icon.Eraser />
						{t('Eraser')}
					</BoardToolbarMenuButton>
					<BoardToolbarMenuButton
						pressed={mode === 'precision-eraser'}
						onClick={() => toggleMode('precision-eraser', false)}
					>
						<Icon.Eraser />
						{t('Precision eraser')}
					</BoardToolbarMenuButton>
				</div>
				{mode === 'pen' && (
					<React.Fragment>
						<Separator className="my-4" orientation="horizontal" />
						<div className="flex flex-col gap-y-2 text-xs">
							{t('Drawing presets')}
							<div className="flex flex-wrap gap-2">
								{presets.map(index => (
									<DrawingPresetPopover key={index} index={index} anchorRef={popupRef} />
								))}
							</div>
						</div>
					</React.Fragment>
				)}
				{mode === 'precision-eraser' && (
					<React.Fragment>
						<Separator className="my-4" orientation="horizontal" />
						<EraserSizeSlider />
					</React.Fragment>
				)}
			</Popover.Popup>
		</Popover.Root>
	);
}
