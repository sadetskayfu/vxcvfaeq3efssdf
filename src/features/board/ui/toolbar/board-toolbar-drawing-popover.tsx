import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { Tooltip } from '@/shared/ui/tooltip';
import { useBoardContext } from '../../board-context';
import { boardStore } from '../../model';
import { DrawingPresetPopover, drawingStore, EraserSizeSlider } from '../../modules/drawing';
import { BoardToolbarMenuButton } from './board-toolbar-menu-button';

export function BoardToolbarDrawingPopover({
	anchorRef,
}: {
	anchorRef: React.RefObject<HTMLDivElement | null>;
}) {
	const isOpen = useAtomValue(boardStore.isPopoverOpen('drawing'));
	const setOpenedPopover = useSetAtom(boardStore.openedPopoverAtom);
	const mode = useAtomValue(boardStore.modeAtom);
	const [subMode, setSubMode] = useAtom(boardStore.drawingSubModeAtom);
	const presets = useAtomValue(drawingStore.drawingPresetsIndexListAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);

	const popupRef = React.useRef<HTMLDivElement>(null);

	const { rootRef } = useBoardContext();
	const { t } = useTranslation();

	const isTriggerActive = isOpen || mode === 'drawing';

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
					toggleMode('drawing', false);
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
					{subMode === 'eraser' || subMode === 'precision-eraser' ? <Icon.Eraser /> : <Icon.Pen />}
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
						pressed={subMode === 'pen'}
						onClick={() => setSubMode('pen')}
					>
						<Icon.Pen />
						{t('Pen')}
						<span className="ml-auto text-neutral-500">Q</span>
					</BoardToolbarMenuButton>
					<BoardToolbarMenuButton
						hotkey="E"
						pressed={subMode === 'eraser'}
						onClick={() => setSubMode('eraser')}
					>
						<Icon.Eraser />
						{t('Eraser')}
						<span className="ml-auto text-neutral-500">E</span>
					</BoardToolbarMenuButton>
					<BoardToolbarMenuButton
						pressed={subMode === 'precision-eraser'}
						onClick={() => setSubMode('precision-eraser')}
					>
						<Icon.Eraser />
						{t('Precision eraser')}
					</BoardToolbarMenuButton>
				</div>
				{subMode === 'pen' && (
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
				{subMode === 'precision-eraser' && (
					<React.Fragment>
						<Separator className="my-4" orientation="horizontal" />
						<EraserSizeSlider />
					</React.Fragment>
				)}
			</Popover.Popup>
		</Popover.Root>
	);
}
