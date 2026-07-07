import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { cn } from 'tailwind-variants';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { ToggleButton } from '@/shared/ui/toggle-button';
import { Tooltip, TooltipGroup } from '@/shared/ui/tooltip';
import { boardStore } from '../../../model/board';
import { CanvasMainToolbarLinesPopover } from './canvas-main-toolbar-lines-popover';
import { CanvasMainToolbarShapesPopover } from './canvas-main-toolbar-shapes-popover';
import { HistoryToolbar } from '../history-toolbar/history-toolbar';
import { Separator } from '@/shared/ui/separator';

export const CanvasMainToolbar = React.memo(function CanvasMainToolbar() {
	const [mode] = useAtom(boardStore.modeAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);

	return (
		<div
			className={cn(
				'absolute top-20 left-1/2 -translate-x-1/2 flex bg-neutral-950 border border-neutral-700 p-1'
			)}
		>
			<TooltipGroup>
				<Tooltip
					className="flex items-center gap-x-1 pr-1"
					content={
						<>
							Select <Key content="S" />
						</>
					}
					side="top"
				>
					<ToggleButton
						onClick={() => toggleMode('selection')}
						pressed={mode === 'selection'}
						aria-label="Select"
						aria-keyshortcuts="s"
						iconButton
					>
						<Icon.MousePointer />
					</ToggleButton>
				</Tooltip>
				<CanvasMainToolbarShapesPopover />
				<CanvasMainToolbarLinesPopover />
				<Separator orientation='vertical' className='mx-2'/>
				<HistoryToolbar />
			</TooltipGroup>
		</div>
	);
});
