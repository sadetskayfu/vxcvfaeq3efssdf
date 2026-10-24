import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { ContextMenu } from '@/shared/ui/context-menu';
import { nodeCustomizationStore } from '../../modules/node-customization';
import { nodeSelectionStore } from '../../modules/node-selection';
import { nodesStore } from '../../modules/nodes';

export function NodesItemList() {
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
	const deleteNodes = useSetAtom(nodesStore.deleteNodes);
	const copyNodes = useSetAtom(nodesStore.copyNodes);
	const copyStyles = useSetAtom(nodeCustomizationStore.copyStyles);
	const pasteStyles = useSetAtom(nodeCustomizationStore.pasteStyles);

	const { t } = useTranslation();

	const isPasteStyleEnabled =
		(hasSelectedFrame && hasCopiedFrameStyles) ||
		(hasCopiedLineStyles && hasSelectedLine) ||
		(hasCopiedDrawnLineStyles && hasSelectedDrawnLine) ||
		(hasCopiedFigureStyles && hasSelectedFigure) ||
		(hasCopiedImageStyles && hasSelectedImage) ||
		(hasCopiedTextNodeStyles && hasSelectedTextNode);

	return (
		<React.Fragment>
			<ContextMenu.Item className="justify-between gap-x-10" onClick={copyNodes}>
				{t('Copy')}
				<span className="text-neutral-500 text-xs">Ctrl + C</span>
			</ContextMenu.Item>
			<ContextMenu.Item className="justify-between gap-x-10" onClick={deleteNodes}>
				{t('Delete')}
				<span className="text-neutral-500 text-xs">Delete</span>
			</ContextMenu.Item>
			<ContextMenu.Item className="justify-between gap-x-10" onClick={copyStyles}>
				{t('Copy styles')}
				<span className="text-neutral-500 text-xs">Ctrl + Alt + C</span>
			</ContextMenu.Item>
			<ContextMenu.Item
				className="justify-between gap-x-10"
				onClick={pasteStyles}
				disabled={!isPasteStyleEnabled}
			>
				{t('Paste styles')}
				<span className="text-neutral-500 text-xs">Ctrl + Alt + V</span>
			</ContextMenu.Item>
		</React.Fragment>
	);
}
