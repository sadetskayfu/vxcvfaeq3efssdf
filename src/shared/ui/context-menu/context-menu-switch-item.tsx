import * as React from 'react';
import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';
import { SwitchListItem } from '@/shared/ui/list-items';

export const ContextMenuSwitchItem = React.forwardRef(function MenuSwitchItem(
	props: ContextMenuSwitchItem.Props,
	forwardedRef: React.ForwardedRef<HTMLDivElement>
) {
	return <BaseContextMenu.CheckboxItem ref={forwardedRef} render={<SwitchListItem />} {...props} />;
});

export namespace ContextMenuSwitchItem {
	export type Props = BaseContextMenu.CheckboxItem.Props;
}
