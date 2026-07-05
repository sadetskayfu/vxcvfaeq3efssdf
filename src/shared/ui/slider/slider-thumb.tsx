import { Slider as BaseSlider } from '@base-ui/react/slider';
import { cn } from 'tailwind-variants';

export function SliderThumb({ className, ...otherProps }: BaseSlider.Thumb.Props) {
	return (
		<BaseSlider.Thumb
			className={cn(
				'size-4 bg-neutral-950 border border-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white',
				className
			)}
            {...otherProps}
		/>
	);
}
