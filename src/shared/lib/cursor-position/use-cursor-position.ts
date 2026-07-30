import { useContext } from '@/shared/hooks/use-context';
import { CursorPositionContext } from './cursor-position-context';

export function useCursorPosition() {
	return useContext(
		CursorPositionContext,
		'CursorPositionContext is missing, useCursorPosition must be used within CursorPositionProvider'
	);
}
