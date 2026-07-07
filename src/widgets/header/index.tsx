import * as React from 'react';
import { CreateTemplateButton, TemplateSelect } from '@/features/templates';

export const Header = React.memo(function Header() {
	return (
		<header className="absolute top-4 left-1/2 -translate-x-1/2 p-2 bg-neutral-950 border border-neutral-700">
			<div className="flex gap-x-1">
				<TemplateSelect />
				<CreateTemplateButton />
			</div>
		</header>
	);
});
