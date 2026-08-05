import * as React from 'react';
import { ColorPickerList } from './color-picker-list';

export const ColorsPanel = React.memo(function ColorsPanel() {
	return (
		<div className="absolute top-25 left-5">
			<ColorPickerList />
		</div>
	);
});
