import { useContext } from '@/shared/hooks/use-context';
import { WindowSizeContext } from './window-size-context';

export function useWindowSize() {
	return useContext(
		WindowSizeContext,
		'WindowSizeContext is missing, useWindowSize must be used within WindowSizeProvider'
	);
}
