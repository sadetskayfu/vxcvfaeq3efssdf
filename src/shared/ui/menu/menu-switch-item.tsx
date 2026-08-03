import * as React from 'react';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import { SwitchListItem } from '@/shared/ui/list-items';

export const MenuSwitchItem = React.forwardRef(function MenuSwitchItem(
	props: MenuSwitchItem.Props,
	forwardedRef: React.ForwardedRef<HTMLDivElement>
) {
	return <BaseMenu.CheckboxItem ref={forwardedRef} render={<SwitchListItem />} {...props} />;
});

export namespace MenuSwitchItem {
	export type Props = BaseMenu.CheckboxItem.Props;
}
