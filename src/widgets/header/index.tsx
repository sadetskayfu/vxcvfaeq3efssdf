import * as React from 'react';
import { CreateTemplateButton, TemplateSelect } from '@/features/templates-practice';

export const Header = React.memo(function Header() {
	return (
		<header className="absolute w-full h-15 top-0 py-2 bg-neutral-950">
			<div className="my-container flex gap-x-1">
				<TemplateSelect />
				<CreateTemplateButton />
			</div>
		</header>
	);
});
