import * as React from 'react';

export function useWindowSize() {
	const [windowSize, setWindowSize] = React.useState<{ width: number; height: number }>({
		height: 0,
		width: 0,
	});

	React.useEffect(() => {
		function resize() {
			setWindowSize({ height: window.innerHeight, width: window.innerWidth });
		}

		resize();

		window.addEventListener('resize', resize);

		return () => {
			window.removeEventListener('resize', resize);
		};
	}, []);

	return { windowSize };
}
