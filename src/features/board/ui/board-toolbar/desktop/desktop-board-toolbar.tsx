import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { BOARD_SHORTCUTS } from '@/features/board/board-shortcuts';
import { boardStore } from '@/features/board/store/board';
import { useTranslation } from '@/shared/lib/translation';
import { Icon } from '@/shared/ui/icons';
import { TooltipGroup } from '@/shared/ui/tooltip';
import { BoardToolbarHistoryButtons } from '../shared/board-toolbar-history-buttons';
import { BoardToolbarToggleButton } from '../shared/board-toolbar-toggle-button';
import { DesktopBoardToolbarFiguresPopover } from './desktop-board-toolbar-figures-popover';
import { DesktopBoardToolbarFramesPopover } from './desktop-board-toolbar-frames-popover';

export function DesktopBoardToolbar() {
	const boardMode = useAtomValue(boardStore.boardModeAtom);
	const toggleBoardMode = useSetAtom(boardStore.toggleBoardMode);
	const toolbarRef = React.useRef<HTMLDivElement>(null);

	const { t } = useTranslation();

	return (
		<div
			aria-label={t('Board toolbar')}
			className="absolute top-1/2 -translate-y-1/2 left-5 flex flex-col gap-y-3"
		>
			<div
				ref={toolbarRef}
				className="bg-white dark:bg-neutral-800 shadow-xl shadow-neutral-300 dark:shadow-neutral-950 rounded-lg p-3 flex flex-col gap-y-1"
			>
				<TooltipGroup>
					<BoardToolbarToggleButton
						label={t('Select')}
						pressed={boardMode === 'selection'}
						ariaKeyshortcuts={BOARD_SHORTCUTS['selection'].ariaKeyshortcuts}
						displayKeyshortcuts={BOARD_SHORTCUTS['selection'].displayKeyshortcuts}
						onClick={() => toggleBoardMode('selection', true)}
					>
						<Icon.MousePointer />
					</BoardToolbarToggleButton>
					<BoardToolbarToggleButton
						label={t('Text')}
						pressed={boardMode === 'text-creation'}
						ariaKeyshortcuts={BOARD_SHORTCUTS['text-creation'].ariaKeyshortcuts}
						displayKeyshortcuts={BOARD_SHORTCUTS['text-creation'].displayKeyshortcuts}
						onClick={() => toggleBoardMode('text-creation', true)}
					>
						<Icon.Type />
					</BoardToolbarToggleButton>
					<DesktopBoardToolbarFiguresPopover anchorRef={toolbarRef} />
					<BoardToolbarToggleButton
						label={t('Line')}
						pressed={boardMode === 'line-creation'}
						ariaKeyshortcuts={BOARD_SHORTCUTS['line-creation'].ariaKeyshortcuts}
						displayKeyshortcuts={BOARD_SHORTCUTS['line-creation'].displayKeyshortcuts}
						onClick={() => toggleBoardMode('line-creation', true)}
					>
						<Icon.MoveUpRight />
					</BoardToolbarToggleButton>
					<DesktopBoardToolbarFramesPopover anchorRef={toolbarRef} />
				</TooltipGroup>
			</div>
			<div className="bg-white dark:bg-neutral-800 shadow-xl shadow-neutral-300 dark:shadow-neutral-950 rounded-lg p-3 flex flex-col gap-y-1">
				<TooltipGroup>
					<BoardToolbarHistoryButtons />
				</TooltipGroup>
			</div>
		</div>
	);
}
