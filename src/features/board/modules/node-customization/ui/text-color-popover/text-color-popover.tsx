import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { ColorsRadioGroup } from '@/features/board/ui';
import { myBoardsStore } from '@/features/my-boards';
import { useTranslation } from '@/shared/lib/translation';
import { Popover } from '@/shared/ui/popover';
import { nodeCustomizationStore } from '../../model';
import { TextColorPopoverTrigger } from './text-color-popover-trigger';

export function TextColorPopover() {
	const [isOpen, setIsOpen] = React.useState<boolean>(false);
	const textColor = useAtomValue(nodeCustomizationStore.getTextColor);
	const setTextStyles = useSetAtom(nodeCustomizationStore.setTextStyles);
	const colors = useAtomValue(myBoardsStore.boardColorsAtom);

	const hex = colors[textColor].hex;

	const { t } = useTranslation();

	return (
		<Popover.Root open={isOpen} onOpenChange={setIsOpen}>
			<TextColorPopoverTrigger active={isOpen} color={hex} />
			<Popover.Popup
				aria-label={t('Text color')}
				className="p-3"
				side="bottom"
				align="start"
				sideOffset={13}
			>
				<ColorsRadioGroup
					color={textColor}
					onColorChange={color => setTextStyles({ fontColor: color })}
					enabledNull={false}
				/>
			</Popover.Popup>
		</Popover.Root>
	);
}
