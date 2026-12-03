import { cn } from 'tailwind-variants';

function Corner({ corner }: { corner: 'tl' | 'tr' | 'bl' | 'br' }) {
	return (
		<span
			className={cn(
				'absolute w-[calc(100%+4px)] h-[calc(100%+4px)] border-current transition-[width,height] group-active:w-full group-active:h-full',
				{
					'top-0 left-0 border-t-2 border-l-2': corner === 'tl',
					'top-0 right-0 border-t-2 border-r-2': corner === 'tr',
					'bottom-0 left-0 border-b-2 border-l-2': corner === 'bl',
					'bottom-0 right-0 border-b-2 border-r-2': corner === 'br',
				}
			)}
		/>
	);
}

export function Border({ className }: { className?: string }) {
	return (
		<span
			aria-hidden='true'
			className={cn(
				`opacity-0 transition-opacity pointer-events-none 
				group-not-data-disabled:group-hover:opacity-100 group-focus-visible:opacity-100`,
				className
			)}
		>
			<Corner corner="tl" />
			<Corner corner="tr" />
			<Corner corner="bl" />
			<Corner corner="br" />
		</span>
	);
}
