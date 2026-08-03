import * as React from 'react';
import { TranslationSelect } from '../translation-select';

export const RightToolbar = React.memo(function RigthTooblar() {
	const toolbarRef = React.useRef<HTMLDivElement>(null);

	return (
		<div
			ref={toolbarRef}
			className="absolute top-5 right-5 p-2 border border-neutral-700 bg-neutral-900 shadow-xl shadow-neutral-950"
		>
			<TranslationSelect anchor={toolbarRef} />
		</div>
	);
});
