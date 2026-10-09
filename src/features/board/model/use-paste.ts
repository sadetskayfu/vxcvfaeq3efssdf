import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom} from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useWindowSize } from '@/shared/lib/window-size';
import { getPasteOffset } from '../helpers/get-paste-offset';
import { getStagePointFromClient } from '../helpers/get-stage-point-from-client';
import { nodesStore } from '../modules/nodes';
import { usePasteImage } from '../modules/paste-image';
import { boardStore } from './store';
import { useCursorPosition } from '@/shared/lib/cursor-position';
import { zoomStore } from '../modules/zoom';
import { panStore } from '../modules/pan';

export function usePaste() {
	const [isInternalCopyLatest, setIsInternalCopyLatest] = useAtom(
		boardStore.isInternalCopyLatestAtom
	);
	const zoom = useAtomValue(zoomStore.zoomAtom)
	const stagePosition = useAtomValue(panStore.stagePositionAtom)
	const copiedNodes = useAtomValue(nodesStore.copiedNodesAtom)
	const nodeRects = useAtomValue(nodesStore.nodeRectsAtom)
	const pasteNodes = useSetAtom(nodesStore.pasteNodes);
	const pasteImage = usePasteImage();

	const { windowWidth, windowHeight } = useWindowSize();
	const { cursorPosition, isVisibleCursor } = useCursorPosition()

	const paste = useStableCallback(async () => {
		if (isInternalCopyLatest) {
			const offset = getPasteOffset({
				copiedNodes,
				nodeRects,
				target: getStagePointFromClient({
					clientPoint: isVisibleCursor ? cursorPosition : { x: windowWidth / 2, y: windowHeight / 2 },
					stagePosition,
					zoom,
				}),
			});

			pasteNodes({ offset: offset ?? undefined });

			return;
		}

		await pasteImage(isVisibleCursor ? cursorPosition : undefined);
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
