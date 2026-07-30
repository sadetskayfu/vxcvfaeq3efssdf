import { useTranslation } from '@/shared/lib/translation';
import { Slider as BaseSlider } from '@/shared/ui/slider';

export function Slider<V extends number>({
	label,
	value,
	onValueChange,
	getValue,
	...otherProps
}: {
	label: string;
	value: V;
	onValueChange: (value: V) => void;
	getValue?: (value: number) => string;
	min: number;
	max: number;
	step: number;
	disabled?: boolean;
}) {
	const { t } = useTranslation();

	return (
		<BaseSlider.Root
			className="w-full"
			value={value}
			onValueChange={value => {
				onValueChange(value as V);
			}}
			{...otherProps}
		>
			<div className="flex justify-between text-xs">
				<BaseSlider.Label>{t(label)}</BaseSlider.Label>
				<BaseSlider.Value className="select-none">
					{(_, values) => (getValue ? getValue(values[0]) : values[0])}
				</BaseSlider.Value>
			</div>
			<BaseSlider.Track className="w-full mt-2">
				<BaseSlider.Thumb />
			</BaseSlider.Track>
		</BaseSlider.Root>
	);
}
