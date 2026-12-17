import * as React from 'react';
import { cn } from 'tailwind-variants';
import { DisabledContainer } from './disabled-container';

export function FloatingPanel({
	className,
	children,
	...otherProps
}: Omit<React.ComponentProps<'div'>, 'children'> & {
	children: React.ReactNode | ((ref: React.RefObject<HTMLDivElement | null>) => React.ReactNode);
}) {
	const containerRef = React.useRef<HTMLDivElement>(null);

	return (
		<div
			ref={containerRef}
			role="presentation"
			className={cn(
				'pointer-events-auto w-fit rounded-lg bg-white p-3 shadow-xl shadow-neutral-300 dark:bg-neutral-800 dark:shadow-neutral-950'
			)}
			{...otherProps}
		>
			<DisabledContainer className={className}>
				{typeof children === 'function' ? children(containerRef) : children}
			</DisabledContainer>
		</div>
	);
}
