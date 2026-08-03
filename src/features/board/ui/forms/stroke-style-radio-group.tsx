import * as React from 'react';
import { Radio, RadioGroup } from '@base-ui/react';
import { capitalizeFirstLetter } from '@/shared/helpers';
import { useTranslation } from '@/shared/lib/translation';
import { AnimatedBorder } from '@/shared/ui/animated-border';
import { STROKE_STYLE_VALUES } from '../../modules/node-customization';
import type { StrokeStyleValue } from '../../modules/node-customization';

export function StrokeStyleRadioGroup({
	value,
	onValueChange,
	disabled,
}: {
	value: StrokeStyleValue;
	onValueChange: (value: StrokeStyleValue) => void;
	disabled?: boolean;
}) {
	const labelId = React.useId();
	const { t } = useTranslation();

	return (
		<RadioGroup
			className="flex flex-col gap-y-2"
			aria-labelledby={labelId}
			value={value}
			onValueChange={onValueChange}
			disabled={disabled}
			onKeyDown={event => {
				if (event.repeat) {
					event.preventBaseUIHandler();
				}
			}}
		>
			<span className="text-xs" id={labelId}>
				{t('Style')}
			</span>
			<div className="flex gap-x-2">
				{STROKE_STYLE_VALUES.map(style => (
					<AnimatedBorder
						key={style}
						color={style === value ? 'accent' : 'secondary'}
						render={
							<Radio.Root
								value={style}
								aria-label={t(`${capitalizeFirstLetter(style)} line`)}
								className={`
                                    group relative h-10 w-10
                                    border border-neutral-700 
                                    flex justify-center items-center`}
								{...(disabled && { tabIndex: -1 })}
							/>
						}
					>
						<div
							className="h-1 w-6 border-t-4 border-neutral-700 group-data-checked:border-green-400"
							style={{ borderStyle: style }}
						/>
					</AnimatedBorder>
				))}
			</div>
		</RadioGroup>
	);
}
