import * as React from 'react';
import { AddNewBoardButton, BoardSelect } from '@/features/my-boards';

export const Header = React.memo(function Header() {
	return (
		<header className="absolute top-5 left-5 p-2 bg-neutral-900 border border-neutral-700 shadow-xl shadow-neutral-950">
			<div className="flex gap-x-1">
				<BoardSelect />
				<AddNewBoardButton />
			</div>
		</header>
	);
});
