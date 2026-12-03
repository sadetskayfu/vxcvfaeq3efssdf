import * as React from 'react';
import { platform } from '@/shared/utils';

const DesktopBoardToolbar = React.lazy(() =>
	import('./desktop').then(m => ({ default: m.DesktopBoardToolbar }))
);

export const BoardToolbar = React.memo(function BoardToolbar() {
	const isTouchDevice = platform.android || platform.ios;

	return (
		<React.Suspense fallback={null}>
			{isTouchDevice ? <DesktopBoardToolbar /> : <DesktopBoardToolbar />}
		</React.Suspense>
	);
});
