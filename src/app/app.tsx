import { useAtom } from 'jotai';
import { cn } from 'tailwind-variants';
import {
	Canvas,
	CanvasMainToolbar,
	nodeManagerStore,
	nodeSelectionStore,
} from '@/features/canvas-practice';
import { useInitTemplates } from '@/features/templates-practice';
import { Header } from '@/widgets/header';
import './styles/index.css';

export function App() {
	const [isCreationRect] = useAtom(nodeManagerStore.isCreationAtom);
	const [isSelectionRect] = useAtom(nodeSelectionStore.isSelectionAtom);

	useInitTemplates();

	return (
		<div
			className={cn('relative min-h-screen flex-col select-none overflow-hidden', {
				'select-none': isCreationRect || isSelectionRect,
			})}
		>
			<Canvas />
			<Header />
			<CanvasMainToolbar />
		</div>
	);
}
