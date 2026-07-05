import { Slider as BaseSlider } from '@base-ui/react/slider';
import { cn } from 'tailwind-variants';

export function SliderTrack({ children, className, ...otherProps }: React.ComponentProps<'div'>) {
	return (
		<BaseSlider.Control
			className={cn('py-1.5 px-2 flex items-center select-none touch-none', className)}
			{...otherProps}
		>
			<BaseSlider.Track className="h-1 w-full bg-neutral-800">
				<BaseSlider.Indicator className="bg-white" />
				{children}
			</BaseSlider.Track>
		</BaseSlider.Control>
	);
}
