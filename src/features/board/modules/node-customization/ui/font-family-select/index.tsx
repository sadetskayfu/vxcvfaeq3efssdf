import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Select } from '@/shared/ui/select';
import { Tooltip } from '@/shared/ui/tooltip';
import { FONT_FAMILY_VALUES, nodeCustomizationStore } from '../../model';

export function FontFamilySelect() {
	const [isOpen, setIsOpen] = React.useState<boolean>(false);
	const fontFamily = useAtomValue(nodeCustomizationStore.getFontFamily);
	const setTextStyles = useSetAtom(nodeCustomizationStore.setTextStyles);

	const { t } = useTranslation();

	return (
		<Select.Root
			open={isOpen}
			onOpenChange={setIsOpen}
			modal={false}
			value={fontFamily}
			onValueChange={value => setTextStyles({ fontFamily: value ?? 'Turret Road' })}
		>
			<Tooltip content={t('Font')}>
				<Select.Trigger
					aria-label={t('Font')}
					render={
						<Button className="w-35" color={isOpen ? 'accent' : 'secondary'} variant="outlined" />
					}
				>
					<span className="truncate" style={{ fontFamily }}>
						{fontFamily}
					</span>
				</Select.Trigger>
			</Tooltip>
			<Select.Popup className="p-2" side="bottom" align="start" sideOffset={13}>
				<ScrollArea.Root className='h-60'>
					<ScrollArea.Viewport>
						<ScrollArea.Content variablePadding>
							{FONT_FAMILY_VALUES.map(fontFamily => (
								<Select.RadioItem
									key={fontFamily}
									value={fontFamily}
									style={{ fontFamily }}
									className="justify-between gap-x-8"
								>
									{fontFamily}
								</Select.RadioItem>
							))}
						</ScrollArea.Content>
						<ScrollArea.Scrollbar />
					</ScrollArea.Viewport>
				</ScrollArea.Root>
			</Select.Popup>
		</Select.Root>
	);
}
