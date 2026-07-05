import * as React from 'react';
import { EMPTY_ARRAY, EMPTY_OBJECT } from '../constants';

type UseDebouncedCallbackParams = {
	delay?: number;
	deps?: React.DependencyList;
};

export function useDebouncedCallback<T extends (...args: any[]) => any>(
	callback: T,
	{ delay = 600, deps = EMPTY_ARRAY }: UseDebouncedCallbackParams | undefined = EMPTY_OBJECT
) {
	const timeoutRef = React.useRef<number | null>(null);

	const debouncedCallback = React.useCallback(
		(...args: Parameters<T>) => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}

			timeoutRef.current = setTimeout(() => {
				callback(...args);
			}, delay);
		},
		[callback, delay, ...deps]
	) as T;

	return debouncedCallback;
}
