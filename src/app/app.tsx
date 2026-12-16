import * as React from 'react';
import { Board, BoardProvider, BoardToolbar, LayersDrawer, ZoomToolbar } from '@/features/board';
import { useInitBoards } from '@/features/my-boards';
import { Toasts } from '@/features/toasts';
import { FloatingPanel } from '@/shared/ui/floating-panel';
import { Header } from '@/widgets/header';
import { ThemeSwitcher } from '@/widgets/theme-switcher';
import { TranslationSelect } from '@/widgets/translation-select';
import './styles/index.css';

export function App() {
	useInitBoards();

	return (
		<div className="flex min-h-screen flex-col bg-white dark:bg-neutral-800">
			<BoardProvider>
				<Board />
				<div className="pointer-events-none absolute left-0 top-0 h-full p-5 flex flex-col justify-between gap-y-10">
					<FloatingPanel>
						<Header />
					</FloatingPanel>
					<BoardToolbar />
					<FloatingPanel>Map</FloatingPanel>
				</div>
				<div className="pointer-events-none absolute right-0 top-0 h-full p-5 flex flex-col justify-between items-end gap-y-10">
					<FloatingPanel className="flex items-center gap-x-10">
						{containerRef => (
							<React.Fragment>
								<ThemeSwitcher />
								<TranslationSelect anchor={containerRef} />
							</React.Fragment>
						)}
					</FloatingPanel>
					<FloatingPanel>
						<LayersDrawer />
					</FloatingPanel>
					<FloatingPanel>
						<ZoomToolbar />
					</FloatingPanel>
				</div>
			</BoardProvider>
			<Toasts />
		</div>
	);
}
