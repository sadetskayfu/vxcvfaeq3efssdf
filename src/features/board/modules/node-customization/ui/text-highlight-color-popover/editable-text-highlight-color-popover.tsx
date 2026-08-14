import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { myBoardsStore } from '@/features/my-boards';
import { useTranslation } from '@/shared/lib/translation';
import { ColorButton } from '@/shared/ui/color-button';
import {
	EditableColorButton,
	EditableRemoveColorButton,
	useActiveMark,
} from '@/shared/ui/editable';
import { Popover } from '@/shared/ui/popover';
import { TextHeighlightColorPopoverTrigger } from './text-highlight-color-popover-trigger';
import type { ColorValue } from '../../model';

export function EditableTextHighlightColorPopover() {
	const [isOpen, setIsOpen] = React.useState<boolean>(false);
	const colors = useAtomValue(myBoardsStore.boardColorsAtom);
	const colorsArray = useAtomValue(myBoardsStore.getBoardColorsArray);
	const activeEditableColor = useActiveMark('highlightColor');

	const hex = activeEditableColor ? colors[activeEditableColor as ColorValue].hex : undefined;

	const { t } = useTranslation();
	const { isEditableElement } = useBoardContext();

	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={(open, event) => {
				if (event.reason === 'focus-out' && event.event instanceof FocusEvent) {
					if (isEditableElement(event.event.relatedTarget)) {
						return;
					}
				}

				if (event.reason === 'outside-press') {
					if (isEditableElement(event.event.target)) {
						return;
					}
				}

				setIsOpen(open);
			}}
		>
			<TextHeighlightColorPopoverTrigger active={isOpen} color={hex} />
			<Popover.Popup
				aria-label={t('Text color')}
				className="p-3"
				side="bottom"
				align="start"
				sideOffset={13}
			>
				<div className="flex flex-col gap-y-2">
					<span className="text-xs">{t('Colors')}</span>
					<div className="grid grid-cols-5 gap-1">
						<EditableRemoveColorButton
							format="highlightColor"
							aria-label={t('No color')}
							render={(props, state) => (
								<ColorButton {...props} color={null} active={state.active} />
							)}
						/>
						{colorsArray.map(color => (
							<EditableColorButton
								key={color.value}
								aria-label={t(`Color`) + ` ${color.value}`}
								colorValue={color.value}
								colorHex={color.hex}
								format="highlight-color"
								render={(props, state) => (
									<ColorButton {...props} color={color.hex} active={state.active} />
								)}
							/>
						))}
					</div>
				</div>
			</Popover.Popup>
		</Popover.Root>
	);
}
