import * as React from 'react';
import { WindowSizeContext } from './window-size-context';

export function WindowSizeProvider({ children }: { children: React.ReactNode }) {
	const [windowSize, setWindowSize] = React.useState<{ width: number; height: number }>({
		width: 0,
		height: 0,
	});

	React.useEffect(() => {
		function resize() {
			setWindowSize(prev => {
				const width = window.innerWidth;
				const height = window.innerHeight;

				if (prev.width === width && prev.height === height) {
					return prev;
				}

				return { width, height };
			});
		}

		resize();

		window.addEventListener('resize', resize);

		return () => {
			window.removeEventListener('resize', resize);
		};
	}, []);

	const contextValue: WindowSizeContext = React.useMemo(
		() => ({ windowWidth: windowSize.width, windowHeight: windowSize.height }),
		[windowSize]
	);

	return <WindowSizeContext.Provider value={contextValue}>{children}</WindowSizeContext.Provider>;
}
