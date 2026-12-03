import { cn } from 'tailwind-variants';
import { Board, BoardProvider, useIsPointerEventsDisabled } from '@/features/board';
import { Toasts } from '@/features/toasts';
import { useInitBoards } from '@/features/my-boards';
import { Header } from '@/widgets/header';
import './styles/index.css';
import { RightToolbar } from '@/widgets/right-toolbar';

export function App() {
	useInitBoards();

	const isPointerEventsDisabled = useIsPointerEventsDisabled();

	return (
		<div
			className={cn('min-h-screen flex flex-col bg-white dark:bg-neutral-800', {
				'pointer-events-none': isPointerEventsDisabled,
			})}
		>
			<BoardProvider>
				<Board />
			</BoardProvider>
			<Header />
			<RightToolbar />
			<Toasts />
		</div>
	);
}
