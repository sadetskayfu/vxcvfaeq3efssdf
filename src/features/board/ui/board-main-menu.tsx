import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Menu } from '@/shared/ui/menu';
import { Separator } from '@/shared/ui/separator';
import { Tooltip } from '@/shared/ui/tooltip';
import { boardStore } from '../model';
import { nodesStore } from '../modules/nodes';

export function BoardMainMenu({ anchor }: { anchor?: React.RefObject<HTMLElement | null> }) {
	const { showGrid, showGuidelines, snapToGrid, snapToObject, showMap } = useAtomValue(
		boardStore.boardSettingsAtom
	);
	const hasCopiedNodes = useAtomValue(nodesStore.hasCopiedNodes);
	const setBoardSettings = useSetAtom(boardStore.setBoardSettings);
	const pasteNodes = useSetAtom(nodesStore.pasteNodes);

	const { t } = useTranslation();

	return (
		<Menu.Root modal={false}>
			<Tooltip content={t('Main menu')} side="bottom">
				<Menu.Trigger aria-label={t('Main menu')} render={<Button iconButton />}>
					<Icon.EllipsisVertical />
				</Menu.Trigger>
			</Tooltip>
			<Menu.Popup className="p-2" side="right" align="start" anchor={anchor}>
				<Menu.Item
					className="justify-between gap-x-10"
					onClick={pasteNodes}
					disabled={!hasCopiedNodes}
				>
					{t('Paste')}
					<span className="text-neutral-500 text-xs">Ctrl + V</span>
				</Menu.Item>
				<Menu.Item>{t('Unlock all')}</Menu.Item>
				<Separator className="my-2" orientation="horizontal" />
				<Menu.SwitchItem
					className="justify-between gap-x-10"
					checked={showGrid}
					onCheckedChange={checked => setBoardSettings({ showGrid: checked })}
				>
					{t('Show grid')}
				</Menu.SwitchItem>
				<Menu.SwitchItem
					className="justify-between gap-x-10"
					checked={snapToGrid}
					onCheckedChange={checked => setBoardSettings({ snapToGrid: checked })}
				>
					{t('Snap to grid')}
				</Menu.SwitchItem>
				<Menu.SwitchItem
					className="justify-between gap-x-10"
					checked={snapToObject}
					onCheckedChange={checked => setBoardSettings({ snapToObject: checked })}
				>
					{t('Snap to objects')}
				</Menu.SwitchItem>
				<Menu.SwitchItem
					className="justify-between gap-x-10"
					checked={showGuidelines}
					onCheckedChange={checked => setBoardSettings({ showGuidelines: checked })}
				>
					{t('Show guidelines')}
				</Menu.SwitchItem>
				<Menu.SwitchItem
					className="justify-between gap-x-10"
					checked={showMap}
					onCheckedChange={checked => setBoardSettings({ showMap: checked })}
				>
					{t('Show map')}
				</Menu.SwitchItem>
			</Menu.Popup>
		</Menu.Root>
	);
}
