import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { BOARD_SHORTCUTS } from '../../board-shortcuts';
import { usePaste } from '../../hooks/use-paste';
import { boardStore } from '../../store/board';
import { BoardContextMenuItem } from './board-context-menu-item';
import { BoardContextMenuSwitchItem } from './board-context-menu-switch-item';

export function BoardContextMenuBoardContent() {
	const { gridVariant, snapToGrid, snapToObject, snapToPixel, showMap } = useAtomValue(
		boardStore.boardSettingsAtom
	);
	const setBoardSettings = useSetAtom(boardStore.setBoardSettings);

	const { t } = useTranslation();
	const paste = usePaste();

	return (
		<React.Fragment>
			<BoardContextMenuItem
				label={t('Paste')}
				shortcuts={BOARD_SHORTCUTS['paste-nodes'].displayKeyshortcuts}
				onClick={paste}
			/>
			<BoardContextMenuSwitchItem
				label={t('Show grid')}
				checked={gridVariant === 'lines'}
				onCheckedChange={checked => setBoardSettings({ gridVariant: checked ? 'lines' : 'hidden' })}
			/>
			<BoardContextMenuSwitchItem
				label={t('Show map')}
				checked={showMap}
				onCheckedChange={checked => setBoardSettings({ showMap: checked })}
			/>
			<BoardContextMenuSwitchItem
				label={t('Snap to grid')}
				checked={snapToGrid}
				onCheckedChange={checked => setBoardSettings({ snapToGrid: checked })}
			/>
			<BoardContextMenuSwitchItem
				label={t('Snap to objects')}
				checked={snapToObject}
				onCheckedChange={checked => setBoardSettings({ snapToObject: checked })}
			/>
			<BoardContextMenuSwitchItem
				label={t('Snap to pixel')}
				checked={snapToPixel}
				onCheckedChange={checked => setBoardSettings({ snapToPixel: checked })}
			/>
		</React.Fragment>
	);
}
