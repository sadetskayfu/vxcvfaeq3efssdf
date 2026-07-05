import * as React from 'react';
import { Radio, RadioGroup } from '@base-ui/react';
import { useAtom } from 'jotai';
import { templateStore } from '@/features/templates';
import { useTranslation } from '@/shared/translation';
import { RadioColor } from '@/shared/ui/radio-color';
import type { Color } from '@/features/board/model/node-customization';

export function CustomizationToolbarColorsRadioGroup({
	initialColor,
	onColorChange,
	onColorCommited,
}: {
	initialColor: Color;
	onColorChange: (color: Color) => void;
	onColorCommited: (color: Color) => void;
}) {
	const [color, setColor] = React.useState<Color>(initialColor);
	const labelId = React.useId();
	const [templateColors] = useAtom(templateStore.templateColorsArray);

	const { t } = useTranslation();

	console.log(templateColors)

	return (
		<div className="flex flex-col gap-y-2">
			<span id={labelId} className='text-xs'>{t('Colors')}</span>
			<RadioGroup
				aria-labelledby={labelId}
				className="grid grid-cols-5 gap-1"
				value={color}
				onValueChange={value => {
					setColor(value);
					onColorChange(value);
					onColorCommited(value);
				}}
			>
				<Radio.Root aria-label={t('No color')} value={null} render={<RadioColor color={null} />} />
				{templateColors.map(c => (
					<Radio.Root
						key={`color-${c.value}`}
						aria-label={t(`Color ${c.value} ${c.hex}`)}
						value={c.value}
						render={<RadioColor color={c.hex} />}
					/>
				))}
			</RadioGroup>
		</div>
	);
}
