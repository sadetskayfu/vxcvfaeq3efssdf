import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { ContextMenu } from '@/shared/ui/context-menu';
import { Separator } from '@/shared/ui/separator';
import { boardStore } from '../../model';
import { nodesStore } from '../../modules/nodes';

export function BoardItemList() {
	const { showGrid, showGuidelines, snapToGrid, snapToObject, showMap } = useAtomValue(
		boardStore.boardSettingsAtom
	);
	const hasCopiedNodes = useAtomValue(nodesStore.hasCopiedNodes);
	const setBoardSettings = useSetAtom(boardStore.setBoardSettings);
	const pasteNodes = useSetAtom(nodesStore.pasteNodes);

	const { t } = useTranslation();

	return (
		<React.Fragment>
			<ContextMenu.Item
				className="justify-between gap-x-10"
				onClick={pasteNodes}
				disabled={!hasCopiedNodes}
			>
				{t('Paste')}
				<span className="text-neutral-500 text-xs">Ctrl + V</span>
			</ContextMenu.Item>
			<ContextMenu.Item>{t('Unlock all')}</ContextMenu.Item>
			<Separator className="my-2" orientation="horizontal" />
			<ContextMenu.SwitchItem
				className="justify-between gap-x-10"
				checked={showGrid}
				onCheckedChange={checked => setBoardSettings({ showGrid: checked })}
			>
				{t('Show grid')}
			</ContextMenu.SwitchItem>
			<ContextMenu.SwitchItem
				className="justify-between gap-x-10"
				checked={snapToGrid}
				onCheckedChange={checked => setBoardSettings({ snapToGrid: checked })}
			>
				{t('Snap to grid')}
			</ContextMenu.SwitchItem>
			<ContextMenu.SwitchItem
				className="justify-between gap-x-10"
				checked={snapToObject}
				onCheckedChange={checked => setBoardSettings({ snapToObject: checked })}
			>
				{t('Snap to objects')}
			</ContextMenu.SwitchItem>
			<ContextMenu.SwitchItem
				className="justify-between gap-x-10"
				checked={showGuidelines}
				onCheckedChange={checked => setBoardSettings({ showGuidelines: checked })}
			>
				{t('Show guidelines')}
			</ContextMenu.SwitchItem>
			<ContextMenu.SwitchItem
				className="justify-between gap-x-10"
				checked={showMap}
				onCheckedChange={checked => setBoardSettings({ showMap: checked })}
			>
				{t('Show map')}
			</ContextMenu.SwitchItem>
		</React.Fragment>
	);
}
