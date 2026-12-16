import { Slider as BaseSlider } from '@base-ui/react/slider';
import { cn } from 'tailwind-variants';

export function SliderTrack({ children, className, ...otherProps }: React.ComponentProps<'div'>) {
	return (
		<BaseSlider.Control
			className={cn(
				'flex touch-none items-center px-2.5 py-2 select-none data-disabled:cursor-not-allowed data-disabled:opacity-35',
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
