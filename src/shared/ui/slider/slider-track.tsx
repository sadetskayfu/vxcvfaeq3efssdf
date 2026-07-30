import { Slider as BaseSlider } from '@base-ui/react/slider';
import { cn } from 'tailwind-variants';

export function SliderTrack({ children, className, ...otherProps }: React.ComponentProps<'div'>) {
	return (
		<BaseSlider.Control
			className={cn(
				'py-2 px-2.5 flex items-center select-none touch-none data-disabled:opacity-35 data-disabled:cursor-not-allowed',
				className
			)}
			{...otherProps}
		>
			<BaseSlider.Track className="h-1 w-full bg-neutral-700">
				<BaseSlider.Indicator className="bg-green-400" />
				{children}
			</BaseSlider.Track>
		</BaseSlider.Control>
	);
}
