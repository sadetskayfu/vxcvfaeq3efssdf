import * as React from 'react';
import {
	Board,
	BoardMinimap,
	BoardProvider,
	BoardToolbar,
	LayersDrawer,
	ZoomToolbar,
} from '@/features/board';
import { FloatingPanel } from '@/features/board/ui';
import { useInitBoards } from '@/features/my-boards';
import { Toasts } from '@/features/toasts';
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
					<BoardMinimap />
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
					<ZoomToolbar />
				</div>
			</BoardProvider>
			<Toasts />
			{/* <div className="fixed bottom-0 w-full">
				<ScrollArea.Root className="bg-black">
					<ScrollArea.Viewport>
						<ScrollArea.Content className="h-60 p-5">
							{nodes.map(node => (
								<div key={node.id}>
									{isLineNode(node) ? (
										<span>
											{node.type} | points:{' '}
											{node.points.flatMap(point => [point.x, point.y]).join(' ')}
										</span>
									) : (
										<span>
											{node.type} | x:{node.x}, y: {node.y}, width: {node.width}, height:{' '}
											{node.height}, rotation: {'rotation' in node ? node.rotation : 'undefinded'}
										</span>
									)}
								</div>
							))}
						</ScrollArea.Content>
						<ScrollArea.Scrollbar />
					</ScrollArea.Viewport>
				</ScrollArea.Root>
			</div> */}
		</div>
	);
}
