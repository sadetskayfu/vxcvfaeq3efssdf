import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Menu } from '@/shared/ui/menu';
import { Tooltip } from '@/shared/ui/tooltip';
import { nodeCustomizationStore } from '../modules/node-customization';
import { nodeSelectionStore } from '../modules/node-selection';
import { nodesStore } from '../modules/nodes';

export function NodesMenu({ anchor }: { anchor?: React.RefObject<HTMLElement | null> }) {
	const hasCopiedLineStyles = useAtomValue(nodeCustomizationStore.hasCopiedLineStyles);
	const hasCopiedShapeStyles = useAtomValue(nodeCustomizationStore.hasCopiedShapeStyles);
	const hasCopiedTextNodeStyles = useAtomValue(nodeCustomizationStore.hasCopiedTextNodeStyles);
	const hasCopiedFrameStyles = useAtomValue(nodeCustomizationStore.hasCopiedFrameStyles);
	const hasSelectedLine = useAtomValue(nodeSelectionStore.hasSelectedLine);
	const hasSelectedDrawnLine = useAtomValue(nodeSelectionStore.hasSelectedDrawnLine)
	const hasSelectedShape = useAtomValue(nodeSelectionStore.hasSelectedShape);
	const hasSelectedTextNode = useAtomValue(nodeSelectionStore.hasSelectedTextNode);
	const hasSelectedFrame = useAtomValue(nodeSelectionStore.hasSelectedFrame);
	const deleteNodes = useSetAtom(nodesStore.deleteNodes);
	const copyNodes = useSetAtom(nodesStore.copyNodes);
	const copyStyles = useSetAtom(nodeCustomizationStore.copyStyles);
	const pasteStyles = useSetAtom(nodeCustomizationStore.pasteStyles);

	const { t } = useTranslation();

	const isPasteStyleEnabled =
		(hasSelectedFrame && hasCopiedFrameStyles) ||
		(hasCopiedLineStyles && (hasSelectedLine || hasSelectedDrawnLine)) ||
		(hasCopiedShapeStyles && hasSelectedShape) ||
		(hasCopiedTextNodeStyles && hasSelectedTextNode);

	return (
		<Menu.Root modal={false}>
			<Tooltip content={t('More')} side="top">
				<Menu.Trigger aria-label={t('More')} render={<Button iconButton />}>
					<Icon.EllipsisVertical />
				</Menu.Trigger>
			</Tooltip>
			<Menu.Popup className="p-2" side="right" align="start" anchor={anchor}>
				<Menu.Item className="justify-between gap-x-10" onClick={copyNodes}>
					{t('Copy')}
					<span className="text-neutral-500 text-xs">Ctrl + C</span>
				</Menu.Item>
				<Menu.Item className="justify-between gap-x-10" onClick={deleteNodes}>
					{t('Delete')}
					<span className="text-neutral-500 text-xs">Delete</span>
				</Menu.Item>
				<Menu.Item className="justify-between gap-x-10" onClick={copyStyles}>
					{t('Copy styles')}
					<span className="text-neutral-500 text-xs">Ctrl + Alt + C</span>
				</Menu.Item>
				<Menu.Item
					className="justify-between gap-x-10"
					onClick={pasteStyles}
					disabled={!isPasteStyleEnabled}
				>
					{t('Paste styles')}
					<span className="text-neutral-500 text-xs">Ctrl + Alt + V</span>
				</Menu.Item>
			</Menu.Popup>
		</Menu.Root>
	);
}
