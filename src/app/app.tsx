import { boardStore, Canvas } from '@/features/canvas';
import { Header } from '@/widgets/header';
import { RightToolbar } from '@/widgets/right-toolbar';
import './styles/index.css';
import { useAtomValue } from 'jotai';
import { cn } from 'tailwind-variants';
import { useInitBoards } from '@/features/my-boards';

export function App() {
	const isToolbarsDisabled = useAtomValue(boardStore.isToolbarsDisabled);

	useInitBoards()

	return (
		<div className={cn('min-h-screen flex flex-col', isToolbarsDisabled && 'pointer-events-none')}>
			<Canvas />
			<Header />
			<RightToolbar />
		</div>
	);
}
