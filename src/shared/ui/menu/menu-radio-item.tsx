import * as React from 'react';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import { RadioVisual } from '../radio-group';

export const MenuRadioItem = React.forwardRef(function MenuRadioItem(
	props: MenuRadioItem.Props,
	forwardedRef: React.ForwardedRef<HTMLDivElement>
) {
	return <BaseMenu.RadioItem ref={forwardedRef} render={<RadioVisual />} {...props} />;
});

export namespace MenuRadioItem {
	export type Props = BaseMenu.RadioItem.Props;
}
