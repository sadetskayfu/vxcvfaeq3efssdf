import * as React from 'react';
import { useBoardContext } from '@/features/board/board-context';
import { capitalizeFirstLetter } from '@/shared/helpers';
import { useTranslation } from '@/shared/lib/translation';
import { Button, ButtonProvider } from '@/shared/ui/button';
import { EditableFontStyleButton, FONT_STYLE_VALUES } from '@/shared/ui/editable';
import { Icon } from '@/shared/ui/icons';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';

export function EditableFontStylePopover() {
	const [isOpen, setIsOpen] = React.useState<boolean>(false);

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
			<Tooltip content={t('Font style')}>
				<Popover.Trigger
					aria-label={t('Font style')}
					render={<Button variant="outlined" iconButton color={isOpen ? 'accent' : 'secondary'} />}
				>
					<Icon.Signature />
				</Popover.Trigger>
			</Tooltip>
			<Popover.Popup
				aria-label={t('Font style')}
				className="p-3 flex gap-x-2"
				side="bottom"
				align="start"
				sideOffset={13}
			>
				<ButtonProvider iconButton>
					{FONT_STYLE_VALUES.map(fontStyle => (
						<EditableFontStyleButton
							key={fontStyle}
							format={fontStyle}
							aria-label={t(capitalizeFirstLetter(fontStyle))}
							render={(props, state) => (
								<Button
									{...props}
									color={state.active ? 'accent' : 'secondary'}
									variant={state.active ? 'ghost' : 'clear'}
								/>
							)}
						/>
					))}
				</ButtonProvider>
			</Popover.Popup>
		</Popover.Root>
	);
}
