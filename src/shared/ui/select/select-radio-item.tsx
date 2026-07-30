import * as React from 'react';
import { Select as BaseSelect } from '@base-ui/react/select';
import { RadioListItem } from '@/shared/ui/list-items';

export const SelectRadioItem = React.forwardRef(function SelectRadioItem(
	props: SelectRadioItem.Props,
	forwardedRef: React.ForwardedRef<HTMLDivElement>
) {
	const { render, ...otherProps } = props;

	return (
		<BaseSelect.Item
			ref={forwardedRef}
			render={<RadioListItem render={render} />}
			{...otherProps}
		/>
	);
});

export namespace SelectRadioItem {
	export type Props = Omit<BaseSelect.Item.Props, 'render'> &
		Pick<RadioListItem.Props, 'render'> & {};
}
