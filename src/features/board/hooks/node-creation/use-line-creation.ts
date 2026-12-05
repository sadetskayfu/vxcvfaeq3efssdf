import * as React from 'react';
import { useAtom, useSetAtom, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { roundTo } from '@/shared/utils';
import { useBoardContext } from '../../board-context';
import { useBoardHandlersContext } from '../../board-handlers-context';
import { ROUNDING_DECIMALS } from '../../constants';
import { constrainTo45 } from '../../modules/snapping';
import { boardStore } from '../../store/board';
import { nodeCreationStore } from '../../store/node-creation';
import { getMidPoint } from '../../utils/geometry';
import { hasMinDragDistance } from '../../utils/geometry/has-min-drag-distance';
import type { LineNodePoint } from '../../model/nodes';
import type Konva from 'konva';

export function useLineCreation() {
	const store = useStore()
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
		const creationRect = store.get(nodeCreationStore.creationRectAtom)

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

		const to45 = (raw: { x: number; y: number }) =>
			constrainTo45({ x: creationRect.x1, y: creationRect.y1 }, raw);

		const point = snappingController.point.move(position, {
			constrain: isAngleLocked ? to45 : undefined,
		});

		setCreationRect({ ...creationRect, x2: point.x, y2: point.y });
	});

	const handlePointerUp = useStableCallback(() => {
		const creationRect = store.get(nodeCreationStore.creationRectAtom)
		
		if (!isCreating || !creationRect) {
			return;
		}

		const startPoint: LineNodePoint = {
			...invertPointToStage({ x: creationRect.x1, y: creationRect.y1 }),
			touched: true,
		};
		const endPoint: LineNodePoint = {
			...invertPointToStage({ x: creationRect.x2, y: creationRect.y2 }),
			touched: true,
		};
		const centerPoint = getMidPoint(startPoint, endPoint);
		const points: LineNodePoint[] = [
			{
				...startPoint,
				x: roundTo(startPoint.x, ROUNDING_DECIMALS),
				y: roundTo(startPoint.y, ROUNDING_DECIMALS),
			},
			{
				x: roundTo(centerPoint.x, ROUNDING_DECIMALS),
				y: roundTo(centerPoint.y, ROUNDING_DECIMALS),
				touched: false,
			},
			{
				...endPoint,
				x: roundTo(endPoint.x, ROUNDING_DECIMALS),
				y: roundTo(endPoint.y, ROUNDING_DECIMALS),
			},
		];

		snappingController.point.end();
		createLine(points);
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
