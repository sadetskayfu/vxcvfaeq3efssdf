import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { useBoardContext } from '../../board-context';
import { BOARD_SHORTCUTS } from '../../board-shortcuts';
import { nodesStore } from '../../store/nodes';
import { BoardContextMenuItem } from './board-context-menu-item';

export function BoardContextMenuNodesContent() {
	const copyNodes = useSetAtom(nodesStore.copySelectedNodes);
	const deleteNodes = useSetAtom(nodesStore.deleteSelectedNodes);
	const copyStyles = useSetAtom(nodesStore.copyStyles);
	const pasteStyles = useSetAtom(nodesStore.pasteStyles);
	const mirrorNodes = useSetAtom(nodesStore.mirrorSelectedNodes);
	const isPasteStylesEnabled = useAtomValue(nodesStore.isPasteStylesEnabled);

	const { nodeRefs } = useBoardContext();
	const { t } = useTranslation();

	return (
		<React.Fragment>
			<BoardContextMenuItem
				label={t('Copy')}
				shortcuts={BOARD_SHORTCUTS['copy-nodes'].displayKeyshortcuts}
				onClick={() => copyNodes(nodeRefs.current)}
			/>
			<BoardContextMenuItem
				label={t('Copy styles')}
				shortcuts={BOARD_SHORTCUTS['copy-styles'].displayKeyshortcuts}
				onClick={copyStyles}
			/>
			<BoardContextMenuItem
				label={t('Paste styles')}
				shortcuts={BOARD_SHORTCUTS['paste-styles'].displayKeyshortcuts}
				onClick={pasteStyles}
				disabled={!isPasteStylesEnabled}
			/>
			<BoardContextMenuItem
				label={t('Reflect horizontally')}
				onClick={() => mirrorNodes('horizontal', nodeRefs.current)}
			/>
			<BoardContextMenuItem
				label={t('Reflect vertically')}
				onClick={() => mirrorNodes('vertical', nodeRefs.current)}
			/>
			<BoardContextMenuItem
				label={t('Delete')}
				shortcuts={BOARD_SHORTCUTS['delete-nodes'].displayKeyshortcuts}
				onClick={deleteNodes}
				className="text-red-400"
			/>
		</React.Fragment>
	);
}
