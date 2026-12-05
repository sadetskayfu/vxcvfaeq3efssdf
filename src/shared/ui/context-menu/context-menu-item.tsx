import * as React from 'react';
import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';
import { Button } from '../button';

export const ContextMenuItem = React.forwardRef(function MenuItem(
	props: ContextMenuItem.Props,
	forwardedRef: React.ForwardedRef<HTMLDivElement>
) {
	const { render, ...otherProps } = props;

	return (
		<BaseContextMenu.Item
			ref={forwardedRef}
			render={
				<Button
					render={render}
					borderProps={{
						visibleWhileFocus: false,
						visibleWhileHover: false,
						visibleWhileHighlighted: true,
					}}
				/>
			}
			{...otherProps}
		/>
	);
});

export namespace ContextMenuItem {
	export type Props = Omit<BaseContextMenu.Item.Props, 'render'> & Button.Props;
}
