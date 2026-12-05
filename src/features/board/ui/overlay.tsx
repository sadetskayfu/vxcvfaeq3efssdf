import * as React from 'react';
import { isTouchDevice } from '@/shared/utils';
import { useBoardHandlersContext } from '../board-handlers-context';

const BoardContextMenu = React.lazy(() =>
	import('./board-context-menu').then(m => ({ default: m.BoardContextMenu }))
);

function OverlayDropZone(props: React.ComponentProps<'div'>) {
	const { handleFigureDrop } = useBoardHandlersContext();

	return <div onDragOver={event => event.preventDefault()} onDrop={handleFigureDrop} {...props} />;
}

export function Overlay({ children }: { children: React.ReactNode }) {
	return (
		<React.Suspense fallback={null}>
			{isTouchDevice ? (
				<OverlayDropZone>{children}</OverlayDropZone>
			) : (
				<BoardContextMenu render={<OverlayDropZone />}>{children}</BoardContextMenu>
			)}
		</React.Suspense>
	);
}
