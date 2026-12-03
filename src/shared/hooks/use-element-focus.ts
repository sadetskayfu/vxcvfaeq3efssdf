import * as React from 'react';

export function useElementFocus<T extends HTMLElement>(
	elementRef: React.RefObject<T | null>,
	initialFocus: boolean = false
) {
	React.useEffect(() => {
		if (initialFocus && elementRef.current) {
			elementRef.current.focus();
		}

		function handleVisibilityChange() {
			if (document.visibilityState === 'visible') {
				elementRef.current?.focus();
			}
		}

		window.addEventListener('visibilitychange', handleVisibilityChange);

		return () => {
			window.removeEventListener('visibilitychange', handleVisibilityChange);
		};
	}, []);
}
