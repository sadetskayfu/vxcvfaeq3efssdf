import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { BOARD_SHORTCUTS } from '@/features/board/board-shortcuts';
import { historyStore } from '@/features/board/store/history';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Tooltip } from '@/shared/ui/tooltip';

export function BoardToolbarHistoryButtons() {
	const hasUndo = useAtomValue(historyStore.hasUndo);
	const hasRedo = useAtomValue(historyStore.hasRedo);
	const undo = useSetAtom(historyStore.undo);
	const redo = useSetAtom(historyStore.redo);

	const { t } = useTranslation();

	return (
		<React.Fragment>
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				content={
					<React.Fragment>
						{t('Undo')} <Key content={BOARD_SHORTCUTS.undo.displayKeyshortcuts} />
					</React.Fragment>
				}
				side="right"
			>
				<Button
					aria-label={t('Undo')}
					aria-keyshortcuts={BOARD_SHORTCUTS.undo.ariaKeyshortcuts}
					onClick={undo}
					disabled={!hasUndo}
					iconButton
				>
					<Icon.Undo />
				</Button>
			</Tooltip>
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				content={
					<React.Fragment>
						{t('Redo')} <Key content={BOARD_SHORTCUTS.redo.displayKeyshortcuts} />
					</React.Fragment>
				}
				side="right"
			>
				<Button
					aria-label={t('Redo')}
					aria-keyshortcuts={BOARD_SHORTCUTS.redo.ariaKeyshortcuts}
					onClick={redo}
					disabled={!hasRedo}
					iconButton
				>
					<Icon.Redo />
				</Button>
			</Tooltip>
		</React.Fragment>
	);
}
