import * as React from 'react';
import { cn } from 'tailwind-variants';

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
				'w-fit pointer-events-auto rounded-lg bg-white p-3 shadow-xl shadow-neutral-300 dark:bg-neutral-800 dark:shadow-neutral-950',
				className
			)}
			{...otherProps}
		>
			{typeof children === 'function' ? children(containerRef) : children}
		</div>
	);
}
