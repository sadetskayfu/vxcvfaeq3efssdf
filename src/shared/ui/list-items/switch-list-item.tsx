import * as React from 'react';
import { cn } from 'tailwind-variants';
import { ListItem } from './list-item';

export const SwitchListItem = React.forwardRef(function SwitchListItem(
	props: SwitchListItem.Props,
	forwardedRef: React.ForwardedRef<HTMLDivElement>
) {
	const { children, className, ...otherProps } = props;

	return (
		<ListItem ref={forwardedRef} className={cn('group', className)} {...otherProps}>
			{children}
			<span
				className={`
					flex h-5 w-10 shrink-0 rounded-full p-0.5 bg-neutral-300 dark:bg-neutral-900
					transition-colors duration-150 ease-out `}
			>
				<span
					className={`
						rounded-full size-4 bg-white dark:bg-neutral-800 
						transition-[translate,background-color] duration-150 ease-out 
						group-data-checked:translate-x-5 group-data-checked:bg-accent-700 dark:group-data-checked:bg-accent-500`}
				/>
			</span>
		</ListItem>
	);
});

export namespace SwitchListItem {
	export type Props = ListItem.Props;
}
