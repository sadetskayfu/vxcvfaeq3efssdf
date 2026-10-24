import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { useTranslation } from '@/shared/lib/translation';
import { Button, ButtonProvider } from '@/shared/ui/button';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { Tooltip } from '@/shared/ui/tooltip';
import { nodeSelectionStore } from '../../../node-selection';
import { nodeCustomizationStore, TEXT_ALIGN_X_VALUES, TEXT_ALIGN_Y_VALUES } from '../../model';
import { getTextAlignIcon } from './get-text-align-icon';

export function TextAligmentPopover() {
	const [isOpen, setIsOpen] = React.useState<boolean>(false);
	const setTextStyles = useSetAtom(nodeCustomizationStore.setTextStyles);
	const hasSelectedShape = useAtomValue(nodeSelectionStore.hasSelectedFigure);
	const textAlignY = useAtomValue(nodeCustomizationStore.getTextAlignY);
	const textAlignX = useAtomValue(nodeCustomizationStore.getTextAlignX);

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
					{getTextAlignIcon(textAlignX)}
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
						{TEXT_ALIGN_X_VALUES.map(align => (
							<Button
								key={align}
								aria-label={t(`Align to the ${align === 'justify' ? 'width' : align}`)}
								onClick={() => setTextStyles({ textAlignX: align })}
								color={align === textAlignX ? 'accent' : 'secondary'}
								variant={align === textAlignX ? 'ghost' : 'clear'}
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
								{TEXT_ALIGN_Y_VALUES.map(align => (
									<Button
										key={align}
										aria-label={t(`Align to the ${align}`)}
										onClick={() => setTextStyles({ textAlignY: align })}
										color={align === textAlignY ? 'accent' : 'secondary'}
										variant={align === textAlignY ? 'ghost' : 'clear'}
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
