import * as React from 'react';
import { useAtom, useSetAtom, useStore } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardHandlersContext } from '../../board-handlers-context';
import { MIN_BOX_NODE_SIZE } from '../../constants';
import { boardStore } from '../../store/board';
import { nodeCreationStore } from '../../store/node-creation';
import { stageStore } from '../../store/stage';
import { round } from '../../utils/geometry';
import { hasMinDragDistance } from '../../utils/geometry/has-min-drag-distance';
import type { Dimensions, Position } from '@/features/board/types';
import type Konva from 'konva';

export function useFigureCreation() {
	const store = useStore();
	const [boardMode, setBoardMode] = useAtom(boardStore.boardModeAtom);
	const setCreationRect = useSetAtom(nodeCreationStore.creationRectAtom);
	const setIsFigureCreatingFromRect = useSetAtom(nodeCreationStore.isFigureCreatingFromRectAtom);
	const createFigure = useSetAtom(nodeCreationStore.createFigure);

	const [isCreating, setIsCreating] = React.useState<boolean>(false);

	const { stageRef, invertPointToStage } = useBoardContext();
	const { snappingController } = useBoardHandlersContext();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0 || boardMode !== 'figure-creation') {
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

		if (!store.get(nodeCreationStore.isFigureCreatingFromRectAtom)) {
			if (
				hasMinDragDistance(
					{ x: creationRect.x1, y: creationRect.y1 },
					{ x: position.x, y: position.y }
				)
			) {
				setIsFigureCreatingFromRect(true);
			}

			return;
		}

		const isSquare = event.ctrlKey || event.shiftKey || event.metaKey;

		const toSquare = (raw: Position): Position => {
			const diffX = raw.x - creationRect.x1;
			const diffY = raw.y - creationRect.y1;
			const maxDiff = Math.max(Math.abs(diffX), Math.abs(diffY));

			return {
				x: creationRect.x1 + Math.sign(diffX) * maxDiff,
				y: creationRect.y1 + Math.sign(diffY) * maxDiff,
			};
		};

		const point = snappingController.point.move(position, {
			constrain: isSquare ? toSquare : undefined,
		});

		setCreationRect({ ...creationRect, x2: point.x, y2: point.y });
	});

	const handlePointerUp = useStableCallback(() => {
		const creationRect = store.get(nodeCreationStore.creationRectAtom);
		const { snapToPixel } = store.get(boardStore.boardSettingsAtom);

		if (!isCreating || !creationRect) {
			return;
		}

		const startPoint = invertPointToStage({ x: creationRect.x1, y: creationRect.y1 });
		const endPoint = invertPointToStage({ x: creationRect.x2, y: creationRect.y2 });

		const x = Math.min(startPoint.x, endPoint.x);
		const y = Math.min(startPoint.y, endPoint.y);

		const nodeDimensions: Dimensions = {
			width: 0,
			height: 0,
		};
		const nodePosition: Position = {
			x,
			y,
		};

		if (store.get(nodeCreationStore.isFigureCreatingFromRectAtom)) {
			nodeDimensions.width = Math.abs(endPoint.x - startPoint.x);
			nodeDimensions.height = Math.abs(endPoint.y - startPoint.y);
		} else {
			const visibleStageBounds = store.get(stageStore.visibleStageBoundsAtom);

			nodeDimensions.width = visibleStageBounds.height / 5;
			nodeDimensions.height = visibleStageBounds.height / 5;
			nodePosition.x = x - nodeDimensions.width / 2;
			nodePosition.y = y - nodeDimensions.height / 2;
		}

		createFigure({
			x: round(nodePosition.x, snapToPixel),
			y: round(nodePosition.y, snapToPixel),
			width: round(Math.max(nodeDimensions.width, MIN_BOX_NODE_SIZE), snapToPixel),
			height: round(Math.max(nodeDimensions.height, MIN_BOX_NODE_SIZE), snapToPixel),
			subType: store.get(nodeCreationStore.creationFigureTypeAtom),
		});

		snappingController.point.end();
		setIsCreating(false);
		setIsFigureCreatingFromRect(false);
		setCreationRect(null);
		setBoardMode('selection');
	});

	React.useEffect(() => {
		if (isCreating && boardMode !== 'figure-creation') {
			setIsCreating(false);
			setIsFigureCreatingFromRect(false);
			setCreationRect(null);
			snappingController.point.end();
		}
	}, [boardMode, isCreating]);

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

	return { handleFigureCreationPointerDown: handlePointerDown };
}
