import * as React from 'react';
import { Radio, RadioGroup } from '@base-ui/react';
import { BORDER_STYLE } from '@/features/board/model/node-customization';
import { capitalizeFirstLetter } from '@/shared/helpers';
import { useTranslation } from '@/shared/translation';
import type { BorderStyle } from '@/features/board/model/node-customization';

export function BorderStyleRadioGroup({
	initialValue,
	onValueChange,
	onValueCommited,
}: {
	initialValue: BorderStyle;
	onValueChange: (value: BorderStyle) => void;
	onValueCommited: (value: BorderStyle) => void;
}) {
	const [value, setValue] = React.useState<BorderStyle>(initialValue);
	const { t } = useTranslation();

	React.useEffect(() => {
		setValue(initialValue);
	}, [initialValue]);

	return (
		<RadioGroup
			aria-label="Border style"
			className="flex justify-between"
			value={value}
			onValueChange={value => {
				setValue(value);
				onValueChange(value);
				onValueCommited(value);
			}}
		>
			{BORDER_STYLE.map(style => (
				<Radio.Root
					key={style}
					value={style}
					aria-label={t(`${capitalizeFirstLetter(style)} line`)}
					className="group h-8 w-8 flex justify-center items-center hover:outline-1 hover:outline-white hover:-outline-offset-1 focus-visible:outline-2 focus-visible:outline-white"
				>
					<div
						className="h-[3px] w-[70%] border-t-3 border-neutral-500 group-data-checked:border-white"
						style={{ borderStyle: style }}
					/>
				</Radio.Root>
			))}
		</RadioGroup>
	);
}
