import * as React from 'react';
import { cn } from 'tailwind-variants';

export function RadioColor({
	className,
	color,
	...otherProps
}: Omit<React.ComponentProps<'span'>, 'color'> & { color: string | null }) {
	return (
		<span
			className={cn(
				'group relative flex h-8 w-8 items-center justify-center border border-white my-focus-outline',
				className
			)}
			style={{ backgroundColor: color ?? undefined }}
			{...otherProps}
		>
			{color === null && (
				<div className="absolute h-px w-full -rotate-45 group-data-checked:hidden bg-white group-hover:bg-transparent group-focus-visible:bg-transparent" />
			)}

			<svg
				aria-hidden
				className="h-6 w-6 opacity-0 group-hover:opacity-50 group-focus-visible:opacity-50 group-data-checked:opacity-100"
				viewBox="0 0 24 24"
			>
				<polyline
					points="4 12 9 17 20 6"
					fill="none"
					stroke="white"
					stroke-width="4"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<polyline
					points="4 12 9 17 20 6"
					fill="none"
					stroke="black"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		</span>
	);
}
