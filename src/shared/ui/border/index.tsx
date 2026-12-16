import { cn } from 'tailwind-variants';

function Corner({ corner }: { corner: 'tl' | 'tr' | 'bl' | 'br' }) {
	return (
		<span
			className={cn(
				'absolute h-[calc(100%+4px)] w-[calc(100%+4px)] border-current transition-[width,height] group-active:h-full group-active:w-full',
				{
					'top-0 left-0 border-t-2 border-l-2': corner === 'tl',
					'top-0 right-0 border-t-2 border-r-2': corner === 'tr',
					'bottom-0 left-0 border-b-2 border-l-2': corner === 'bl',
					'right-0 bottom-0 border-r-2 border-b-2': corner === 'br',
				}
			)}
		/>
	);
}

export function Border({
	className,
	visibleWhileFocus = true,
	visibleWhileHover = true,
	visibleWhileHighlighted = false,
	alwaysVisible = false,
}: Border.Props) {
	return (
		<span
			aria-hidden="true"
			className={cn(
				`pointer-events-none absolute top-0 left-0 h-full w-full opacity-0 transition-opacity`,
				visibleWhileFocus && 'group-focus-visible:opacity-100',
				visibleWhileHover && 'group-not-data-disabled:group-hover:opacity-100',
				visibleWhileHighlighted && 'group-not-data-disabled:group-data-highlighted:opacity-100',
				alwaysVisible && 'opacity-100',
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

export namespace Border {
	export type Props = {
		className?: string;
		visibleWhileFocus?: boolean;
		visibleWhileHover?: boolean;
		visibleWhileHighlighted?: boolean;
		alwaysVisible?: boolean;
	};
}
