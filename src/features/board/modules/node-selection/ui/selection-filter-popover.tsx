import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Popover } from '@/shared/ui/popover';
import { nodeSelectionStore } from '../model';

export function SelectionFilterPopover() {
	const [isOpen, setIsOpen] = React.useState<boolean>(false);
	const selectedFiguresIds = useAtomValue(nodeSelectionStore.getSelectedFiguresIds);
	const selectedLinesIds = useAtomValue(nodeSelectionStore.getSelectedLinesIds);
	const selectedDrawnLinesIds = useAtomValue(nodeSelectionStore.getSelectedDrawnLinesIds);
	const selectedFramesIds = useAtomValue(nodeSelectionStore.getSelectedFramesIds);
	const selectedTextNodesIds = useAtomValue(nodeSelectionStore.getSelectedTextNodesIds);
	const selectedImagesIds = useAtomValue(nodeSelectionStore.getSelectedImagesIds);
	const selectNodes = useSetAtom(nodeSelectionStore.selectNodes);

	const totalCount =
		selectedFiguresIds.length +
		selectedLinesIds.length +
		selectedFramesIds.length +
		selectedTextNodesIds.length +
		selectedDrawnLinesIds.length +
		selectedImagesIds.length;

	const { t } = useTranslation();

	return (
		<Popover.Root open={isOpen} onOpenChange={setIsOpen}>
			<Popover.Trigger
				render={
					<Button className="gap-x-1" variant="outlined" color={isOpen ? 'accent' : 'secondary'} />
				}
			>
				<span>{t('Filter')}</span>
				<span>({totalCount})</span>
			</Popover.Trigger>
			<Popover.Popup
				aria-label={t('Filter')}
				className="p-3 flex flex-col gap-y-1"
				side="bottom"
				align="start"
				sideOffset={13}
			>
				{selectedFramesIds.length > 0 && (
					<ListItem
						totalCount={selectedFramesIds.length}
						onClick={() => selectNodes(selectedFramesIds, 'replace')}
					>
						<Icon.Frame />
						{t('Frame')}
					</ListItem>
				)}
				{selectedFiguresIds.length > 0 && (
					<ListItem
						totalCount={selectedFiguresIds.length}
						onClick={() => selectNodes(selectedFiguresIds, 'replace')}
					>
						<Icon.Shapes />
						{t('Shape')}
					</ListItem>
				)}
				{selectedLinesIds.length > 0 && (
					<ListItem
						totalCount={selectedLinesIds.length}
						onClick={() => selectNodes(selectedLinesIds, 'replace')}
					>
						<Icon.MoveUpRight />
						{t('Line')}
					</ListItem>
				)}
				{selectedDrawnLinesIds.length > 0 && (
					<ListItem
						totalCount={selectedDrawnLinesIds.length}
						onClick={() => selectNodes(selectedDrawnLinesIds, 'replace')}
					>
						<Icon.Pen />
						{t('Pen')}
					</ListItem>
				)}
				{selectedTextNodesIds.length > 0 && (
					<ListItem
						totalCount={selectedTextNodesIds.length}
						onClick={() => selectNodes(selectedTextNodesIds, 'replace')}
					>
						<Icon.Type />
						{t('Text')}
					</ListItem>
				)}
				{selectedImagesIds.length > 0 && (
					<ListItem
						totalCount={selectedImagesIds.length}
						onClick={() => selectNodes(selectedImagesIds, 'replace')}
					>
						<Icon.Image />
						{t('Image')}
					</ListItem>
				)}
			</Popover.Popup>
		</Popover.Root>
	);
}

function ListItem({
	children,
	totalCount,
	onClick,
}: React.ComponentProps<'button'> & { totalCount: number }) {
	return (
		<Button className="gap-x-10 justify-between" onClick={onClick}>
			<div className="flex items-center gap-x-3">{children}</div>
			<span className="text-neutral-500">{totalCount}</span>
		</Button>
	);
}
