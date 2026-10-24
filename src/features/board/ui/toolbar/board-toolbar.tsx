import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Tooltip, TooltipGroup } from '@/shared/ui/tooltip';
import { boardStore } from '../../model';
import { HistoryToolbar } from '../../modules/history';
import { BoardToolbarDrawingPopover } from './board-toolbar-drawing-popover';
import { BoardToolbarFramesPopover } from './board-toolbar-frames-popover';
import { BoardToolbarFiguresPopover } from './board-toolbar-figures-popover';

export const BoardToolbar = React.memo(function BoardToolbar() {
	const mode = useAtomValue(boardStore.modeAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);

	const toolbarRef = React.useRef<HTMLDivElement>(null);

	const { t } = useTranslation();

	return (
		<div className="absolute top-1/2 -translate-y-1/2 left-5 flex flex-col gap-y-3">
			<div
				ref={toolbarRef}
				className={
					'flex flex-col gap-y-1 bg-neutral-900 border border-neutral-800 shadow-xl shadow-neutral-950 p-2'
				}
			>
				<TooltipGroup>
					<Tooltip
						className="flex items-center gap-x-1 pr-1"
						content={
							<>
								{t('Select')} <Key content="V" />
							</>
						}
						side="right"
					>
						<Button
							color={mode === 'selection' ? 'accent' : 'secondary'}
							variant={mode === 'selection' ? 'ghost' : 'clear'}
							iconButton
							aria-keyshortcuts="V"
							onClick={() => toggleMode('selection')}
						>
							<Icon.MousePointer />
						</Button>
					</Tooltip>
					<Tooltip
						className="flex items-center gap-x-1 pr-1"
						content={
							<>
								{t('Text')} <Key content="T" />
							</>
						}
						side="right"
					>
						<Button
							color={mode === 'text-creation' ? 'accent' : 'secondary'}
							variant={mode === 'text-creation' ? 'ghost' : 'clear'}
							iconButton
							aria-keyshortcuts="T"
							onClick={() => toggleMode('text-creation')}
						>
							<Icon.Type />
						</Button>
					</Tooltip>
					<BoardToolbarFiguresPopover anchorRef={toolbarRef} />
					<Tooltip
						className="flex items-center gap-x-1 pr-1"
						content={
							<>
								{t('Line')} <Key content="S" />
							</>
						}
						side="right"
					>
						<Button
							color={mode === 'line-creation' ? 'accent' : 'secondary'}
							variant={mode === 'line-creation' ? 'ghost' : 'clear'}
							iconButton
							aria-keyshortcuts="S"
							onClick={() => toggleMode('line-creation')}
						>
							<Icon.MoveUpRight />
						</Button>
					</Tooltip>
					<BoardToolbarDrawingPopover anchorRef={toolbarRef} />
					<BoardToolbarFramesPopover anchorRef={toolbarRef} />
				</TooltipGroup>
			</div>
			<HistoryToolbar />
		</div>
	);
});
