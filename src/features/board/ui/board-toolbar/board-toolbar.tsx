import * as React from 'react';
import { isTouchDevice } from '@/shared/utils';

const DesktopBoardToolbar = React.lazy(() =>
	import('./desktop').then(m => ({ default: m.DesktopBoardToolbar }))
);

export const BoardToolbar = React.memo(function BoardToolbar() {
	return (
		<React.Suspense fallback={null}>
			{isTouchDevice ? <DesktopBoardToolbar /> : <DesktopBoardToolbar />}
		</React.Suspense>
	);
});
