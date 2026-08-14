import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { useTranslation } from '@/shared/lib/translation';
import { Button, ButtonProvider } from '@/shared/ui/button';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { Tooltip } from '@/shared/ui/tooltip';
import { nodeSelectionStore } from '../../../node-selection';
import {
	HORIZONTAL_TEXT_ALIGN_VALUES,
	nodeCustomizationStore,
	VERTICAL_TEXT_ALIGN_VALUES,
} from '../../model';
import { getTextAlignIcon } from './get-text-align-icon';

export function TextAligmentPopover() {
	const [isOpen, setIsOpen] = React.useState<boolean>(false);
	const setTextStyles = useSetAtom(nodeCustomizationStore.setTextStyles);
	const hasSelectedShape = useAtomValue(nodeSelectionStore.hasSelectedShape);
	const verticalTextAlign = useAtomValue(nodeCustomizationStore.getVerticalTextAlign);
	const horizontalTextAlign = useAtomValue(nodeCustomizationStore.getHorizontalTextAlign);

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
			<Tooltip content={t('Text aligment')}>
				<Popover.Trigger
					aria-label={t('Text aligment')}
					render={<Button variant="outlined" iconButton color={isOpen ? 'accent' : 'secondary'} />}
				>
					{getTextAlignIcon(horizontalTextAlign)}
				</Popover.Trigger>
			</Tooltip>
			<Popover.Popup
				aria-label={t('Text aligment')}
				className="p-3"
				side="bottom"
				align="start"
				sideOffset={13}
			>
				<ButtonProvider iconButton>
					<div className="flex gap-x-2">
						{HORIZONTAL_TEXT_ALIGN_VALUES.map(align => (
							<Button
								key={align}
								aria-label={t(`Align to the ${align === 'justify' ? 'width' : align}`)}
								onClick={() => setTextStyles({ horizontalTextAlign: align })}
								color={align === horizontalTextAlign ? 'accent' : 'secondary'}
								variant={align === horizontalTextAlign ? 'ghost' : 'clear'}
							>
								{getTextAlignIcon(align)}
							</Button>
						))}
					</div>
					{hasSelectedShape && (
						<React.Fragment>
							{' '}
							<Separator orientation="horizontal" className="my-2" />
							<div className="flex gap-x-2">
								{VERTICAL_TEXT_ALIGN_VALUES.map(align => (
									<Button
										key={align}
										aria-label={t(`Align to the ${align}`)}
										onClick={() => setTextStyles({ verticalTextAlign: align })}
										color={align === verticalTextAlign ? 'accent' : 'secondary'}
										variant={align === verticalTextAlign ? 'ghost' : 'clear'}
									>
										{getTextAlignIcon(align)}
									</Button>
								))}
							</div>
						</React.Fragment>
					)}
				</ButtonProvider>
			</Popover.Popup>
		</Popover.Root>
	);
}
