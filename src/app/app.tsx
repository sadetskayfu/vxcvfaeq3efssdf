import { useAtom } from 'jotai';
import { cn } from 'tailwind-variants';
import { Board, historyStore, nodeManagerStore, nodeSelectionStore } from '@/features/board';
import { useInitTemplates } from '@/features/templates-practice';
import { Header } from '@/widgets/header';
import './styles/index.css';
import { Canvas, CanvasMainToolbar } from '@/features/canvas-practice';

export function App() {
	const [isCreationRect] = useAtom(nodeManagerStore.isCreationRectAtom);
	const [isSelectionRect] = useAtom(nodeSelectionStore.isSelectionRectAtom);
	const [nodes] = useAtom(nodeManagerStore.nodesAtom);
	const [history] = useAtom(historyStore.historyAtom);

	//console.log(history)

	useInitTemplates();

	return (
		<div
			className={cn('relative min-h-screen flex-col select-none overflow-hidden', {
				'select-none': isCreationRect || isSelectionRect,
			})}
		>
			<Canvas/>
			<Header />
			<CanvasMainToolbar />
		</div>
	);
}
