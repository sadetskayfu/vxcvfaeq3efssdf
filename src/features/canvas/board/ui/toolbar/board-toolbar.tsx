import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { cn } from 'tailwind-variants';
import { HistoryToolbar } from '@/features/canvas/history';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { ToggleButton } from '@/shared/ui/toggle-button';
import { Tooltip, TooltipGroup } from '@/shared/ui/tooltip';
import { boardStore } from '../../model';
import { BoardToolbarLinesPopover } from './board-toolbar-lines-popover';
import { BoardToolbarShapesPopover } from './board-toolbar-shapes-popover';

export const BoardToolbar = React.memo(function BoardToolbar() {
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
				<BoardToolbarShapesPopover />
				<BoardToolbarLinesPopover />
				<HistoryToolbar />
			</TooltipGroup>
		</div>
	);
});
