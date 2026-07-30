import { Slider as BaseSlider } from '@base-ui/react/slider';
import { cn } from 'tailwind-variants';

export function SliderThumb({ className, ...otherProps }: BaseSlider.Thumb.Props) {
	return (
		<BaseSlider.Thumb
			className={cn(
				'size-5 bg-neutral-900 border border-green-400 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-green-400',
				className
			)}
			{...otherProps}
		/>
	);
}
