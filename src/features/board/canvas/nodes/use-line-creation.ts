import * as React from 'react';
import { useAtom, useSetAtom, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardContext } from '../../board-context';
import { useBoardHandlersContext } from '../../board-handlers-context';
import { constrainTo45 } from '../../modules/snapping';
import { boardStore } from '../../store/board';
import { nodeCreationStore } from '../../store/node-creation';
import { roundPoint } from '../../utils/geometry';
import { hasMinDragDistance } from '../../utils/geometry/has-min-drag-distance';
import type { Point } from '../../types';
import type Konva from 'konva';

export function useLineCreation() {
	const store = useStore();
	const [boardMode, setBoardMode] = useAtom(boardStore.boardModeAtom);
	const setCreationRect = useSetAtom(nodeCreationStore.creationRectAtom);
	const setIsLineCreatingFromRect = useSetAtom(nodeCreationStore.isLineCreatingFromRectAtom);
	const createLine = useSetAtom(nodeCreationStore.createLine);

	const [isCreating, setIsCreating] = React.useState<boolean>(false);

	const { stageRef, invertPointToStage } = useBoardContext();
	const { snappingController } = useBoardHandlersContext();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0 || boardMode !== 'line-creation') {
			return;
		}

		const position = stageRef.current?.getPointerPosition();

		if (!position) {
			return;
		}

		const point = snappingController.point.start(position, { space: 'screen' });

		setCreationRect({
			x1: point.x,
			x2: point.x,
			y1: point.y,
			y2: point.y,
		});

		setIsCreating(true);
	});

	const handlePointerMove = useStableCallback((event: PointerEvent) => {
		const creationRect = store.get(nodeCreationStore.creationRectAtom);

		if (!isCreating || !creationRect) {
			return;
		}

		const position = stageRef.current?.getPointerPosition();

		if (!position) {
			return;
		}

		if (!store.get(nodeCreationStore.isLineCreatingFromRectAtom)) {
			if (
				hasMinDragDistance(
					{ x: creationRect.x1, y: creationRect.y1 },
					{ x: position.x, y: position.y }
				)
			) {
				setIsLineCreatingFromRect(true);
			}

			return;
		}

		const isAngleLocked = event.ctrlKey || event.shiftKey;

		const to45 = (raw: Point) => constrainTo45({ x: creationRect.x1, y: creationRect.y1 }, raw);

		const point = snappingController.point.move(position, {
			constrain: isAngleLocked ? to45 : undefined,
		});

		setCreationRect({ ...creationRect, x2: point.x, y2: point.y });
	});

	const handlePointerUp = useStableCallback(() => {
		const creationRect = store.get(nodeCreationStore.creationRectAtom);
		const { snapToPixel } = store.get(boardStore.boardSettingsAtom);

		if (!isCreating || !creationRect) {
			return;
		}

		const startPoint = roundPoint(
			invertPointToStage({ x: creationRect.x1, y: creationRect.y1 }),
			snapToPixel
		);
		const endPoint = roundPoint(
			invertPointToStage({ x: creationRect.x2, y: creationRect.y2 }),
			snapToPixel
		);

		snappingController.point.end();
		createLine([startPoint, endPoint]);
		setIsCreating(false);
		setIsLineCreatingFromRect(false);
		setCreationRect(null);
		setBoardMode('selection');
	});

	React.useEffect(() => {
		if (isCreating && boardMode !== 'line-creation') {
			snappingController.point.end();
			setIsCreating(false);
			setIsLineCreatingFromRect(false);
			setCreationRect(null);
		}
	}, [isCreating, boardMode]);

	React.useEffect(() => {
		if (isCreating) {
			document.addEventListener('pointermove', handlePointerMove);
			document.addEventListener('pointerup', handlePointerUp);

			return () => {
				document.removeEventListener('pointermove', handlePointerMove);
				document.removeEventListener('pointerup', handlePointerUp);
			};
		}
	}, [isCreating, handlePointerMove, handlePointerUp]);

	return { handleLineCreationPointerDown: handlePointerDown };
}
