import * as React from 'react';
import { TranslationSelect } from '../translation-select';

export const RightToolbar = React.memo(function RigthTooblar() {
	return (
		<div className="absolute top-5 right-5 p-2 border border-neutral-700 bg-neutral-900 shadow-xl shadow-neutral-950">
			<TranslationSelect />
		</div>
	);
});
