import * as React from 'react';
import { cn } from 'tailwind-variants';
import { ListItem } from './list-item';

export const RadioListItem = React.forwardRef(function RadioListItem(
	props: RadioListItem.Props,
	forwardedRef: React.ForwardedRef<HTMLDivElement>
) {
	const { children, className, ...otherProps } = props;

	return (
		<ListItem ref={forwardedRef} className={cn('group', className)} {...otherProps}>
			{children}
			<span
				className={
					// prettier-ignore
					`w-2 h-2
                    bg-green-400 
                    opacity-0 transition-opacity
                    group-data-checked:opacity-100
                    group-data-selected:opacity-100`
				}
			/>
		</ListItem>
	);
});

export namespace RadioListItem {
	export type Props = ListItem.Props;
}
