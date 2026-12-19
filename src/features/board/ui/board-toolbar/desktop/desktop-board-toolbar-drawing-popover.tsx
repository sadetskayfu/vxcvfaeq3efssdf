import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { BOARD_SHORTCUTS } from '@/features/board/board-shortcuts';
import { boardStore } from '@/features/board/store/board';
import { drawingStore } from '@/features/board/store/drawing';
import { drawingPresetsStore } from '@/features/board/store/drawing-presets';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { SwitchListItem } from '@/shared/ui/list-items';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { Tooltip } from '@/shared/ui/tooltip';
import { BoardToolbarDrawingPreset } from '../shared/board-toolbar-drawing-preset';
import type { DrawingTool } from '@/features/board/store/drawing/state';

/** Кнопка тулбара «Рисование» и поповер: ручка или ластик, пресеты ручки или режим ластика. */
export function DesktopBoardToolbarDrawingPopover({
	anchorRef,
}: {
	anchorRef?: React.RefObject<HTMLDivElement | null>;
}) {
	const isOpen = useAtomValue(boardStore.isBoardToolbarPopoverOpen('drawing'));
	const boardMode = useAtomValue(boardStore.boardModeAtom);
	const drawingTool = useAtomValue(drawingStore.drawingToolAtom);
	const selectDrawingTool = useSetAtom(drawingStore.selectDrawingTool);
	const setOpenedPopover = useSetAtom(boardStore.openedBoardToolbarPopoverAtom);

	const isActive = isOpen || boardMode === 'drawing';
	const shortcut = drawingTool === 'pen' ? BOARD_SHORTCUTS.pen : BOARD_SHORTCUTS.eraser;

	const { t } = useTranslation();

	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={open => {
				if (open) {
					// открытие включает последний выбранный инструмент
					selectDrawingTool(drawingTool);
				}

				setOpenedPopover(open ? 'drawing' : null);
			}}
		>
			<Tooltip
				className="flex items-center gap-x-2 pr-1"
				side="right"
				content={
					<React.Fragment>
						{t(drawingTool === 'pen' ? 'Pen' : 'Eraser')}{' '}
						<Key content={shortcut.displayKeyshortcuts} />
					</React.Fragment>
				}
			>
				<Popover.Trigger
					aria-label={t('Drawing')}
					aria-keyshortcuts={shortcut.ariaKeyshortcuts}
					render={
						<Button
							color={isActive ? 'accent' : 'secondary'}
							variant={isActive ? 'ghost' : 'clear'}
							iconButton
						/>
					}
				>
					{drawingTool === 'pen' ? <Icon.Pen /> : <Icon.Eraser />}
				</Popover.Trigger>
			</Tooltip>
			<Popover.Popup
				anchor={anchorRef}
				side="right"
				align="start"
				className="flex w-64 flex-col gap-y-3 p-3"
			>
				<div role="group" aria-label={t('Drawing')} className="grid grid-cols-2 gap-2">
					<DrawingToolButton tool="pen" pressed={drawingTool === 'pen'} onSelect={selectDrawingTool} />
					<DrawingToolButton
						tool="eraser"
						pressed={drawingTool === 'eraser'}
						onSelect={selectDrawingTool}
					/>
				</div>
				<Separator orientation="horizontal" />
				{drawingTool === 'pen' ? <DrawingPresetList /> : <EraserModeSwitch />}
			</Popover.Popup>
		</Popover.Root>
	);
}

function DrawingToolButton({
	tool,
	pressed,
	onSelect,
}: {
	tool: DrawingTool;
	pressed: boolean;
	onSelect: (tool: DrawingTool) => void;
}) {
	const { t } = useTranslation();
	const shortcut = tool === 'pen' ? BOARD_SHORTCUTS.pen : BOARD_SHORTCUTS.eraser;

	return (
		<Button
			className="gap-x-2"
			size="3"
			aria-pressed={pressed ? 'true' : 'false'}
			aria-keyshortcuts={shortcut.ariaKeyshortcuts}
			variant={pressed ? 'ghost' : 'clear'}
			color={pressed ? 'accent' : 'secondary'}
			borderProps={{ alwaysVisible: pressed }}
			onClick={() => onSelect(tool)}
		>
			{tool === 'pen' ? <Icon.Pen /> : <Icon.Eraser />}
			{t(tool === 'pen' ? 'Pen' : 'Eraser')}
			<Key className="ml-auto" content={shortcut.displayKeyshortcuts} />
		</Button>
	);
}

function DrawingPresetList() {
	const presets = useAtomValue(drawingPresetsStore.drawingPresetsAtom);
	const [activeIndex, setActiveIndex] = useAtom(drawingPresetsStore.activeDrawingPresetIndexAtom);

	const { t } = useTranslation();

	return (
		<div role="group" aria-label={t('Drawing presets')} className="grid grid-cols-2 gap-2">
			{presets.map((preset, index) => (
				<BoardToolbarDrawingPreset
					key={index}
					index={index}
					preset={preset}
					pressed={index === activeIndex}
					onSelect={setActiveIndex}
				/>
			))}
		</div>
	);
}

function EraserModeSwitch() {
	const [eraseOnlyDrawn, setEraseOnlyDrawn] = useAtom(drawingStore.eraseOnlyDrawnAtom);

	const { t } = useTranslation();

	return (
		<SwitchListItem
			className="justify-between gap-x-4 px-2"
			render={
				<button
					type="button"
					role="switch"
					aria-checked={eraseOnlyDrawn}
					data-checked={eraseOnlyDrawn ? '' : undefined}
					onClick={() => setEraseOnlyDrawn(!eraseOnlyDrawn)}
				/>
			}
		>
			{t('Erase only drawings')}
		</SwitchListItem>
	);
}
