import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useWindowSize } from '@/shared/lib/window-size';
import { roundTo } from '@/shared/utils';
import { MIN_NODE_SIZE, ROUNDING_DECIMALS } from '../../constants';
import { boardStore } from '../../store/board';
import { nodeCreationStore } from '../../store/node-creation';
import { panStore } from '../../store/pan';
import { zoomStore } from '../../store/zoom';
import { getVisibleStageBounds } from '../../utils/get-visible-stage-bounds';
import { hasMinDragDistance } from '../../utils/has-min-drag-distance';
import type { Dimensions, Position } from '@/features/board/types';
import type Konva from 'konva';
import { useBoardHandlersContext } from '../../board-handlers-context';

export function useFigureCreation() {
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);
	const [boardMode, setBoardMode] = useAtom(boardStore.boardModeAtom);
	const creationFigureType = useAtomValue(nodeCreationStore.creationFigureTypeAtom);
	const [creationRect, setCreationRect] = useAtom(nodeCreationStore.creationRectAtom);
	const [isFigureCreatingFromRect, setIsFigureCreatingFromRect] = useAtom(
		nodeCreationStore.isFigureCreatingFromRectAtom
	);
	const createFigure = useSetAtom(nodeCreationStore.createFigure);

	const [isCreating, setIsCreating] = React.useState<boolean>(false);

	const { stageRef, invertPointToStage } = useBoardContext();
	const { snappingController } = useBoardHandlersContext()

	const { windowWidth, windowHeight } = useWindowSize();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0 || boardMode !== 'figure-creation') {
			return;
		}

		const position = stageRef.current?.getPointerPosition();

		if (!position) {
			return;
		}

		const point = snappingController.point.start(position, { space: 'screen' })

		setCreationRect({
			x1: point.x,
			x2: point.x,
			y1: point.y,
			y2: point.y,
		});
		setIsCreating(true);
	});

	const handlePointerMove = useStableCallback((event: PointerEvent) => {
		if (!isCreating || !creationRect) {
			return;
		}

		const position = stageRef.current?.getPointerPosition();

		if (!position) {
			return;
		}

		if (!isFigureCreatingFromRect) {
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

		const point = snappingController.point.move(position, { constrain: isSquare ? toSquare : undefined });

		setCreationRect({ ...creationRect, x2: point.x, y2: point.y });
	});

	const handlePointerUp = useStableCallback(() => {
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

		if (isFigureCreatingFromRect) {
			nodeDimensions.width = Math.abs(endPoint.x - startPoint.x);
			nodeDimensions.height = Math.abs(endPoint.y - startPoint.y);
		} else {
			const visibleStageBounds = getVisibleStageBounds({
				zoom,
				stagePosition,
				windowHeight,
				windowWidth,
			});

			nodeDimensions.width = visibleStageBounds.height / 5;
			nodeDimensions.height = visibleStageBounds.height / 5;
			nodePosition.x = x - nodeDimensions.width / 2;
			nodePosition.y = y - nodeDimensions.height / 2;
		}

		createFigure({
			x: roundTo(nodePosition.x, ROUNDING_DECIMALS),
			y: roundTo(nodePosition.y, ROUNDING_DECIMALS),
			width: roundTo(Math.max(nodeDimensions.width, MIN_NODE_SIZE), ROUNDING_DECIMALS),
			height: roundTo(Math.max(nodeDimensions.height, MIN_NODE_SIZE), ROUNDING_DECIMALS),
			subType: creationFigureType,
		});

		snappingController.point.end()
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
			snappingController.point.end()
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
