import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Menu } from '@/shared/ui/menu';
import { Separator } from '@/shared/ui/separator';
import { Tooltip } from '@/shared/ui/tooltip';
import { useBoardContext } from '../board-context';
import { EXPORT_FORMAT_VALUES, EXPORT_QUALITY_VALUES } from '../modules/export';
import { exportStore } from '../modules/export/model/store';
import { nodeCustomizationStore } from '../modules/node-customization';
import { nodeSelectionStore } from '../modules/node-selection';
import { nodesStore } from '../modules/nodes';

export function NodesMenu({ anchor }: { anchor?: React.RefObject<HTMLElement | null> }) {
	const hasCopiedLineStyles = useAtomValue(nodeCustomizationStore.hasCopiedLineStyles);
	const hasCopiedFigureStyles = useAtomValue(nodeCustomizationStore.hasCopiedFigureStyles);
	const hasCopiedTextNodeStyles = useAtomValue(nodeCustomizationStore.hasCopiedTextNodeStyles);
	const hasCopiedFrameStyles = useAtomValue(nodeCustomizationStore.hasCopiedFrameStyles);
	const hasCopiedDrawnLineStyles = useAtomValue(nodeCustomizationStore.hasCopiedDrawnLineStyles)
	const hasCopiedImageStyles = useAtomValue(nodeCustomizationStore.hasCopiedImageStyles)
	const hasSelectedLine = useAtomValue(nodeSelectionStore.hasSelectedLine);
	const hasSelectedDrawnLine = useAtomValue(nodeSelectionStore.hasSelectedDrawnLine)
	const hasSelectedFigure = useAtomValue(nodeSelectionStore.hasSelectedFigure);
	const hasSelectedTextNode = useAtomValue(nodeSelectionStore.hasSelectedTextNode);
	const hasSelectedFrame = useAtomValue(nodeSelectionStore.hasSelectedFrame);
	const hasSelectedImage = useAtomValue(nodeSelectionStore.hasSelectedImage)
	const [exportQuality, setExportQuality] = useAtom(exportStore.quality);
	const [exportFormat, setExportFormat] = useAtom(exportStore.format);
	const deleteNodes = useSetAtom(nodesStore.deleteNodes);
	const copyNodes = useSetAtom(nodesStore.copyNodes);
	const copyStyles = useSetAtom(nodeCustomizationStore.copyStyles);
	const pasteStyles = useSetAtom(nodeCustomizationStore.pasteStyles);

	const { t } = useTranslation();

	const { handleExportAsImage, handleExportAsPdf } = useBoardContext();

	const isPasteStyleEnabled =
		(hasSelectedFrame && hasCopiedFrameStyles) ||
		(hasCopiedLineStyles && hasSelectedLine) ||
		(hasCopiedDrawnLineStyles && hasSelectedDrawnLine) ||
		(hasCopiedFigureStyles && hasSelectedFigure) ||
		(hasCopiedImageStyles && hasSelectedImage) ||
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
				<Separator className="my-2" />
				<Menu.Item className="justify-between gap-x-10" onClick={handleExportAsPdf}>
					{t('Export as PDF')}
				</Menu.Item>
				<Menu.Item className="justify-between gap-x-10" onClick={handleExportAsImage}>
					{t('Export as image')}
				</Menu.Item>
				<Menu.RadioGroup
					className="flex items-center justify-between gap-x-4 pl-4 py-1"
					value={exportFormat}
					onValueChange={setExportFormat}
				>
					{t('Format')}
					<div className="flex gap-x-2">
						{EXPORT_FORMAT_VALUES.map(format => (
							<Menu.RadioItem className="min-w-15" key={format} value={format}>
								{format.toUpperCase()}
							</Menu.RadioItem>
						))}
					</div>
				</Menu.RadioGroup>
				<Menu.RadioGroup
					className="flex items-center justify-between gap-x-4 pl-4 py-1"
					value={exportQuality}
					onValueChange={setExportQuality}
				>
					{t('Quality')}
					<div className="flex gap-x-2">
						{EXPORT_QUALITY_VALUES.map(quality => (
							<Menu.RadioItem key={quality} value={quality}>
								{quality}x
							</Menu.RadioItem>
						))}
					</div>
				</Menu.RadioGroup>
			</Menu.Popup>
		</Menu.Root>
	);
}
