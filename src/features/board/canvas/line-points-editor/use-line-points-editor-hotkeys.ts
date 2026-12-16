import * as React from 'react';
import { useSetAtom } from 'jotai';
import { isTextInputTarget } from '@/shared/utils';
import { nodesStore } from '../../store/nodes';

export function useLinePointsEditorHotkeys() {
	const deleteSelectedPoint = useSetAtom(nodesStore.deleteSelectedLinePoint);

	React.useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (
				(event.key !== 'Delete' && event.key !== 'Backspace') ||
				    isTextInputTarget(event.target)
			) {
				return;
			}

			if (deleteSelectedPoint()) {
				event.preventDefault();
				event.stopImmediatePropagation();
			}
		};

		window.addEventListener('keydown', handleKeyDown, { capture: true });

		return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
	}, []);
}
