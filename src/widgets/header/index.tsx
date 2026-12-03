import * as React from 'react';
import { AddNewBoardButton, BoardSelect } from '@/features/my-boards';
import { Separator } from '@/shared/ui/separator';
import { TooltipGroup } from '@/shared/ui/tooltip';

export const Header = React.memo(function Header() {
	const headerRef = React.useRef<HTMLDivElement>(null);

	return (
		<header
			ref={headerRef}
			className="absolute top-5 left-5 p-3 bg-white dark:bg-neutral-800 shadow-xl shadow-neutral-300 dark:shadow-neutral-950 rounded-lg"
		>
			<div className="flex">
				<TooltipGroup>
					<div className="flex gap-x-1">
						<BoardSelect />
						<AddNewBoardButton />
					</div>
					<Separator className="mx-2" orientation="vertical" />
				</TooltipGroup>
			</div>
		</header>
	);
});
