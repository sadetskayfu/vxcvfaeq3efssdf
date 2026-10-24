import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { cmToPx } from '@/features/board/helpers';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { FRAMES_BY_KEYS } from '../../frame-presets';
import { nodeCreationStore } from './store';
import type Konva from 'konva';

export function useFrameCreation() {
	const [mode, setMode] = useAtom(boardStore.modeAtom);
	const creationFrameKey = useAtomValue(nodeCreationStore.creationFrameKeyAtom);
	const createFrame = useSetAtom(nodeCreationStore.createFrame);

	const { stageRef } = useBoardContext();

	const handleFrameCreationPointerClick = useStableCallback(
		(event: Konva.KonvaEventObject<PointerEvent>) => {
			if (event.evt.button !== 0 || mode !== 'frame-creation') {
				return;
			}

			const position = stageRef.current?.getRelativePointerPosition();

			if (!position) {
				return;
			}

			const frame = FRAMES_BY_KEYS[creationFrameKey];

			const width = frame.unit === 'px' ? frame.width : cmToPx(frame.width);
			const height = frame.unit === 'px' ? frame.height : cmToPx(frame.height);
			const x = position.x - width / 2;
			const y = position.y - height / 2;

			createFrame({ x, y, width, height });
			setMode('selection');
		}
	);

	return { handleFrameCreationPointerClick };
}
