import * as React from 'react';
import { BoardMainMenu } from '@/features/board';
import { AddNewBoardButton, BoardSelect } from '@/features/my-boards';
import { Separator } from '@/shared/ui/separator';
import { TooltipGroup } from '@/shared/ui/tooltip';

export const Header = React.memo(function Header() {
	const headerRef = React.useRef<HTMLDivElement>(null);

	return (
		<header
			ref={headerRef}
			className="absolute top-5 left-5 p-2 bg-neutral-900 border border-neutral-700 shadow-xl shadow-neutral-950"
		>
			<div className="flex">
				<TooltipGroup>
					<div className="flex gap-x-1">
						<BoardSelect />
						<AddNewBoardButton />
					</div>
					<Separator className="mx-2" orientation="vertical" />
					<BoardMainMenu anchor={headerRef} />
				</TooltipGroup>
			</div>
		</header>
	);
});
