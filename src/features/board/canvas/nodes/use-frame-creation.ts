import * as React from 'react';
import { useStore } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { FRAME_PRESETS_BY_KEYS } from '../../model/frame-presets';
import { boardStore } from '../../store/board';
import { nodeCreationStore } from '../../store/node-creation';
import { cmToPx, round } from '../../utils/geometry';
import type Konva from 'konva';

export function useFrameCreation() {
	const store = useStore();
	const { stageRef } = useBoardContext();

	const handleFrameCreationPointerClick = React.useCallback(
		(event: Konva.KonvaEventObject<PointerEvent>) => {
			if (event.evt.button !== 0) {
				return;
			}

			const boardMode = store.get(boardStore.boardModeAtom);
			const { snapToPixel } = store.get(boardStore.boardSettingsAtom);

			if (boardMode !== 'frame-creation') {
				return;
			}

			const position = stageRef.current?.getRelativePointerPosition();

			if (!position) {
				return;
			}

			const presetKey = store.get(nodeCreationStore.creationFramePresetKeyAtom);

			const frame = FRAME_PRESETS_BY_KEYS[presetKey];

			const width = frame.unit === 'px' ? frame.width : cmToPx(frame.width);
			const height = frame.unit === 'px' ? frame.height : cmToPx(frame.height);
			const x = position.x - width / 2;
			const y = position.y - height / 2;

			store.set(nodeCreationStore.createFrame, {
				x: round(x, snapToPixel),
				y: round(y, snapToPixel),
				width: round(width, snapToPixel),
				height: round(height, snapToPixel),
			});
			store.set(boardStore.boardModeAtom, 'selection');
		},
		[]
	);

	return { handleFrameCreationPointerClick };
}
