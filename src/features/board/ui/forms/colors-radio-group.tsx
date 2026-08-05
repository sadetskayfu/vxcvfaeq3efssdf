import * as React from 'react';
import { Radio, RadioGroup } from '@base-ui/react';
import { useAtomValue } from 'jotai';
import { myBoardsStore } from '@/features/my-boards';
import { useTranslation } from '@/shared/lib/translation';
import { RadioColor } from '@/shared/ui/radio-color';
import type { ColorValue } from '../../modules/node-customization';

export function ColorsRadioGroup<N extends boolean = true>({
	color,
	onColorChange,
	enabledNull = true as N,
}: {
	color: N extends true ? ColorValue | null : ColorValue;
	onColorChange: (color: N extends true ? ColorValue | null : ColorValue) => void;
	enabledNull?: N;
}) {
	const labelId = React.useId();
	const boardColors = useAtomValue(myBoardsStore.getBoardColorsArray);

	const { t } = useTranslation();

	return (
		<div className="flex flex-col gap-y-2">
			<span className="text-xs" id={labelId}>
				{t('Colors')}
			</span>
			<RadioGroup
				aria-labelledby={labelId}
				className="grid grid-cols-5 gap-1"
				value={color}
				onValueChange={onColorChange}
				onKeyDown={event => {
					if (event.repeat) {
						event.preventBaseUIHandler();
					}
				}}
			>
				{enabledNull && (
					<Radio.Root
						aria-label={t('No color')}
						value={null}
						render={<RadioColor color={null} />}
					/>
				)}
				{boardColors.map(c => (
					<Radio.Root
						key={`color-${c.value}`}
						aria-label={t('Color') + ` ${c.value}`}
						value={c.value}
						render={<RadioColor color={c.hex} />}
					/>
				))}
			</RadioGroup>
		</div>
	);
}
