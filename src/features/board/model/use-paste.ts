import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCursorPosition } from '@/shared/lib/cursor-position';
import { useWindowSize } from '@/shared/lib/window-size';
import { getStagePointFromClient } from '../helpers/get-stage-point-from-client';
import { nodesStore } from '../modules/nodes';
import { panStore } from '../modules/pan';
import { usePasteImage } from '../modules/paste-image';
import { zoomStore } from '../modules/zoom';
import { boardStore } from './store';

export function usePaste() {
	const [isInternalCopyLatest, setIsInternalCopyLatest] = useAtom(
		boardStore.isInternalCopyLatestAtom
	);
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);
	const pasteNodes = useSetAtom(nodesStore.pasteNodes);
	const pasteImage = usePasteImage();

	const { windowWidth, windowHeight } = useWindowSize();
	const { cursorPosition, isVisibleCursor } = useCursorPosition();

	const paste = useStableCallback(async () => {
		const positionToPaste = getStagePointFromClient({
			clientPoint: isVisibleCursor ? cursorPosition : { x: windowWidth / 2, y: windowHeight / 2 },
			stagePosition,
			zoom,
		});

		if (isInternalCopyLatest) {
			pasteNodes(positionToPaste);

			return;
		} else {
			await pasteImage(positionToPaste);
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
