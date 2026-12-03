import * as React from 'react';
import { ThemeSwitcher } from '../theme-switcher';
import { TranslationSelect } from '../translation-select';

export const RightToolbar = React.memo(function RigthTooblar() {
	const toolbarRef = React.useRef<HTMLDivElement>(null);

	return (
		<div
			ref={toolbarRef}
			className="absolute top-5 right-5 p-3 rounded-lg bg-white dark:bg-neutral-800 shadow-xl shadow-neutral-300 dark:shadow-neutral-950"
		>
			<div className="flex items-center gap-x-2">
				<ThemeSwitcher />
				<TranslationSelect anchor={toolbarRef} />
			</div>
		</div>
	);
});
