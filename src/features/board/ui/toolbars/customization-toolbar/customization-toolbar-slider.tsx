import * as React from 'react';
import { useTranslation } from '@/shared/translation';
import { Slider } from '@/shared/ui/slider';


export function CustomizationToolbarSlider<V extends number>({
	label,
	initialValue,
	onValueChange,
	onValueCommited,
	getValue,
	...otherProps
}: {
	label: string;
	initialValue: V;
	onValueChange: (value: V) => void;
	onValueCommited: (value: V) => void;
	getValue?: (value: number) => string;
	min: number;
	max: number;
	step: number;
}) {
	const [value, setValue] = React.useState<V>(initialValue);
	const { t } = useTranslation();

	React.useEffect(() => {
		setValue(initialValue);
	}, [initialValue]);

	return (
		<Slider.Root
			value={value}
			onValueChange={value => {
				setValue(value as V);
				onValueChange(value as V);
			}}
			onValueCommitted={value => {
				onValueCommited(value as V);
			}}
			{...otherProps}
		>
			<Slider.Track className="w-full">
				<Slider.Thumb />
			</Slider.Track>
			<div className="flex justify-between text-xs mt-2">
				<Slider.Label>{t(label)}</Slider.Label>
				<Slider.Value className="text-neutral-500">
					{(_, values) => (getValue ? getValue(values[0]) : values[0])}
				</Slider.Value>
			</div>
		</Slider.Root>
	);
}
