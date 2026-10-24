import { NumberField } from '@base-ui/react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button, ButtonProvider } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Input } from '@/shared/ui/input';
import { Tooltip } from '@/shared/ui/tooltip';
import { FONT_SIZE_STEP, MAX_FONT_SIZE, MIN_FONT_SIZE, nodeCustomizationStore } from '../../model';

export function FontSizeInput() {
	const fontSize = useAtomValue(nodeCustomizationStore.getFontSize);
	const setTextStyles = useSetAtom(nodeCustomizationStore.setTextStyles);

	const { t } = useTranslation();

	return (
		<NumberField.Root
			value={fontSize}
			onValueChange={value => setTextStyles({ fontSize: value ?? fontSize })}
			step={FONT_SIZE_STEP}
			min={MIN_FONT_SIZE}
			max={MAX_FONT_SIZE}
			allowWheelScrub
		>
			<NumberField.Group className="flex gap-x-1">
				<Tooltip content={t('Font size')}>
					<NumberField.Input
						aria-label={t('Font size')}
						render={<Input className="w-15 text-center" />}
					/>
				</Tooltip>
				<div className="flex flex-col h-full gap-y-1">
					<ButtonProvider variant="outlined" className="h-full w-7 p-0">
						<Tooltip side="top" content={t('Increase font size')}>
							<NumberField.Increment aria-label={t('Increase font size')} render={<Button />}>
								<Icon.ChevronUp />
							</NumberField.Increment>
						</Tooltip>
						<Tooltip side="bottom" content={t('Decrease font size')}>
							<NumberField.Decrement aria-label={t('Decrease font size')} render={<Button />}>
								<Icon.ChevronDown />
							</NumberField.Decrement>
						</Tooltip>
					</ButtonProvider>
				</div>
			</NumberField.Group>
		</NumberField.Root>
	);
}
