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
                    flex h-5 w-9 p-0.5 shrink-0
                    border border-neutral-700
                    transition-colors duration-150 ease-out
                    group-data-checked:border-green-400`
                }
			>
				<span
					className={
						`size-3.5 bg-neutral-700 
                        transition-[translate,background-color] duration-150 ease-out
                        group-data-checked:translate-x-4 group-data-checked:bg-green-400`
					}
				/>
			</span>
		</ListItem>
	);
});

export namespace SwitchListItem {
	export type Props = ListItem.Props;
}
