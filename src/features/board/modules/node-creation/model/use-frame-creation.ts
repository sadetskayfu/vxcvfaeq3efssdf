import { useAtomValue, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useWindowSize } from '@/shared/lib/window-size';
import { backgroundStore, getVisibleRect } from '../../background';
import { adjustRectToRatio, FRAME_RATIONS, isNodeVisible, nodesStore } from '../../nodes';
import { nodeCreationStore } from './store';
import type { FrameRatio } from '../../nodes';
import type { Rect } from '@/features/board/types';
import { useBoardContext } from '@/features/board/board-context';

export function useFrameCreation() {
	const frames = useAtomValue(nodesStore.getFrameNodes);
	const stageZoom = useAtomValue(backgroundStore.zoomAtom);
	const stagePosition = useAtomValue(backgroundStore.backgroundPositionAtom);
	const createFrame = useSetAtom(nodeCreationStore.createFrame);

    const {stageRef, nodeRefs} = useBoardContext()
	const { windowWidth, windowHeight } = useWindowSize();

	const visibleRect = getVisibleRect({ stagePosition, stageZoom, windowHeight, windowWidth });

	const handleFrameCreate = useStableCallback((frameRatio: FrameRatio) => {
		const ratio = FRAME_RATIONS[frameRatio];

		const visibledFrames = frames.filter(frame => {
            const stage = stageRef.current
            const frameRef = nodeRefs.current.get(frame.id)

            if (!frameRef || !stage) {
                return false
            }

			return isNodeVisible(frameRef.getClientRect(), stage.width(), stage.height()) ? true : false;
		});

		let frameRect: Rect | undefined;

		if (visibledFrames.length > 0) {
			const lastFrame = visibledFrames[visibledFrames.length - 1];
			frameRect = adjustRectToRatio(lastFrame, ratio);
            frameRect.x = lastFrame.x + lastFrame.width + 100
		} else {
			const centerX = visibleRect.x + visibleRect.width / 2;
			const centerY = visibleRect.y + visibleRect.height / 2;
			const height = visibleRect.height / 3;
			const width = visibleRect.width / 3;
            const x = centerX - width / 2 
            const y = centerY - height / 2

			frameRect = adjustRectToRatio(
				{
					width,
					height,
					x,
					y,
				},
				ratio
			);
		}

		createFrame(frameRect);
	});

	return { handleFrameCreate };
}
