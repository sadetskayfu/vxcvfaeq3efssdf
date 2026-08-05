import { Header } from '@/widgets/header';
import { RightToolbar } from '@/widgets/right-toolbar';
import './styles/index.css';
import { useAtomValue } from 'jotai';
import { cn } from 'tailwind-variants';
import { Board, boardStore } from '@/features/board';
import { ColorsPanel, useInitBoards } from '@/features/my-boards';
import { Toasts } from '@/features/toasts';

export function App() {
	const isToolbarsDisabled = useAtomValue(boardStore.isToolbarsDisabled);

	useInitBoards();

	return (
		<div
			className={cn(
				'min-h-screen flex flex-col bg-neutral-800',
				isToolbarsDisabled && 'pointer-events-none'
			)}
		>
			<Board />
			<Header />
			<RightToolbar />
			<ColorsPanel />
			<Toasts />
		</div>
	);
}
