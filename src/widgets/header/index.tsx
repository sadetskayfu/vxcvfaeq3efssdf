import * as React from 'react';
import { AddNewBoardButton, BoardSelect } from '@/features/my-boards';
import { TooltipGroup } from '@/shared/ui/tooltip';

export const Header = React.memo(function Header() {
	return (
		<header>
			<div className="flex">
				<TooltipGroup>
					<div className="flex gap-x-1">
						<BoardSelect />
						<AddNewBoardButton />
					</div>
				</TooltipGroup>
			</div>
		</header>
	);
});
