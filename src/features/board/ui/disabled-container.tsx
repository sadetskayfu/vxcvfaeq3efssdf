import { cn } from 'tailwind-variants';
import { useIsPointerEventsDisabled } from '../hooks/use-is-pointer-events-disabled';

export function DisabledContainer({ children, className }: React.ComponentProps<'div'>) {
	const isDisabled = useIsPointerEventsDisabled();

	return (
		<div role="presentation" className={cn(isDisabled && 'pointer-events-none', className)}>
			{children}
		</div>
	);
}
