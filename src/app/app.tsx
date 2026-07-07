import { cn } from 'tailwind-variants';
import {
	Canvas,
	CanvasMainToolbar,
} from '@/features/canvas';
import { useInitTemplates } from '@/features/templates';
import { Header } from '@/widgets/header';
import './styles/index.css';
import { CursorTrail } from '@/shared/ui/cursor-trail';

export function App() {
	useInitTemplates();

	return (
		<div
			className={cn('relative min-h-screen flex-col select-none overflow-hidden', {
			})}
		>
			<CursorTrail />
			<Canvas />
			<Header />
			<CanvasMainToolbar />
		</div>
	);
}
