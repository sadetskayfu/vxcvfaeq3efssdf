import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { getVisibleRect } from '@/features/board/helpers/get-visible-rect';
import { isFrameMode } from '@/features/board/helpers/is-frame-mode';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useWindowSize } from '@/shared/lib/window-size';
import { adjustRectToRatio, FRAME_RATIONS, isNodeVisible, nodesStore } from '../../nodes';
import { panStore } from '../../pan';
import { useSnappable } from '../../snappable';
import { zoomStore } from '../../zoom';
import { nodeCreationStore } from './store';
import type { Rect } from '@/features/board/types';
import type Konva from 'konva';

export function useFrameCreation() {
	const frames = useAtomValue(nodesStore.getFrameNodes);
	const stageZoom = useAtomValue(zoomStore.zoomAtom);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);
	const createFrame = useSetAtom(nodeCreationStore.createFrame);
	const [mode, setMode] = useAtom(boardStore.modeAtom);

	const { stageRef, nodeRefs } = useBoardContext();
	const { windowWidth, windowHeight } = useWindowSize();
	const { applyPointSnap } = useSnappable();

	const visibleRect = getVisibleRect({ stagePosition, stageZoom, windowHeight, windowWidth });

	const handleFrameCreationPointerClick = useStableCallback(
		(event: Konva.KonvaEventObject<PointerEvent>) => {
			if (event.evt.button !== 0 || !isFrameMode(mode)) {
				return;
			}

			const position = stageRef.current?.getPointerPosition();

			if (!position) {
				return;
			}

			const ratio = FRAME_RATIONS[mode];

			const visibledFrames = frames.filter(frame => {
				const stage = stageRef.current;
				const frameRef = nodeRefs.current.get(frame.id);

				if (!frameRef || !stage) {
					return false;
				}

				return isNodeVisible(frameRef.getClientRect(), stage.width(), stage.height())
					? true
					: false;
			});

			const lastFrame = visibledFrames[visibledFrames.length - 1];

			const frameRect: Rect = adjustRectToRatio(
				lastFrame ?? { width: visibleRect.width / 3, height: visibleRect.height / 3, x: 0, y: 0 },
				ratio
			);

			const { snappedStagePoint } = applyPointSnap({ x: position.x, y: position.y });

			frameRect.x = snappedStagePoint.x;
			frameRect.y = snappedStagePoint.y;

			createFrame(frameRect);
			setMode('selection');
		}
	);

	return { handleFrameCreationPointerClick };
}
