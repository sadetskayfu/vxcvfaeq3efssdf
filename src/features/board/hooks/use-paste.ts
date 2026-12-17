import * as React from 'react';
import { useAtom, useSetAtom, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCursorPosition } from '@/shared/lib/cursor-position';
import { useBoardContext } from '../board-context';
import { boardStore } from '../store/board';
import { nodesStore } from '../store/nodes';
import { stageStore } from '../store/stage';

export function usePaste() {
	const store = useStore();
	const [isInternalCopyLatest, setIsInternalCopyLatest] = useAtom(
		boardStore.isInternalCopyLatestAtom
	);

	const pasteNodes = useSetAtom(nodesStore.pasteNodes);
	//const pasteImage = usePasteImage();

	const { cursorPosition, isVisibleCursor } = useCursorPosition();
	const { invertPointToStage } = useBoardContext();

	const paste = useStableCallback(async () => {
		const stageSize = store.get(stageStore.stageSizeAtom);

		const positionToPaste = invertPointToStage(
			isVisibleCursor ? cursorPosition : { x: stageSize.width / 2, y: stageSize.height / 2 }
		);

		if (isInternalCopyLatest) {
			pasteNodes(positionToPaste);

			return;
		} else {
			//await pasteImage(positionToPaste);
		}
	});

	React.useEffect(() => {
		const handleBlur = () => setIsInternalCopyLatest(false);

		window.addEventListener('blur', handleBlur);

		return () => {
			window.removeEventListener('blur', handleBlur);
		};
	}, []);

	return paste;
}
