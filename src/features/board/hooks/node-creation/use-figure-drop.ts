import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useWindowSize } from '@/shared/lib/window-size';
import { roundTo } from '@/shared/utils';
import { useBoardContext } from '../../board-context';
import { MIN_NODE_SIZE, ROUNDING_DECIMALS } from '../../constants';
import { boardStore } from '../../store/board';
import { nodeCreationStore } from '../../store/node-creation';
import { panStore } from '../../store/pan';
import { zoomStore } from '../../store/zoom';
import { getVisibleStageBounds } from '../../utils/get-visible-stage-bounds';
import type { Dimensions, Position } from '../../types';

export function useFigureDrop() {
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);
	const draggableFigureType = useAtomValue(nodeCreationStore.draggableFigureTypeAtom);
	const createFigure = useSetAtom(nodeCreationStore.createFigure);
	const setBoardMode = useSetAtom(boardStore.boardModeAtom);
	const setOpenedBoardToolbarPopover = useSetAtom(boardStore.openedBoardToolbarPopover);

	const { windowWidth, windowHeight } = useWindowSize();
	const { stageRef } = useBoardContext();

	const handleDrop = useStableCallback((event: React.DragEvent) => {
		if (draggableFigureType === null) {
			return;
		}

		stageRef.current?.setPointersPositions(event);

		const position = stageRef.current?.getRelativePointerPosition();

		if (!position) {
			return;
		}

		const nodeDimensions: Dimensions = {
			width: 0,
			height: 0,
		};
		const nodePosition: Position = {
			x: 0,
			y: 0,
		};

		const visibleStageBounds = getVisibleStageBounds({
			zoom,
			stagePosition,
			windowHeight,
			windowWidth,
		});

		const size = visibleStageBounds.height / 5;

		nodeDimensions.width = size;
		nodeDimensions.height = size;
		nodePosition.x = position.x - nodeDimensions.width / 2;
		nodePosition.y = position.y - nodeDimensions.height / 2;

		createFigure({
			x: roundTo(nodePosition.x, ROUNDING_DECIMALS),
			y: roundTo(nodePosition.y, ROUNDING_DECIMALS),
			width: roundTo(Math.max(nodeDimensions.width, MIN_NODE_SIZE), ROUNDING_DECIMALS),
			height: roundTo(Math.max(nodeDimensions.height, MIN_NODE_SIZE), ROUNDING_DECIMALS),
			subType: draggableFigureType,
		});

		setBoardMode('selection');
		setOpenedBoardToolbarPopover(null);
	});

	return {
		handleFigureDrop: handleDrop,
	};
}
