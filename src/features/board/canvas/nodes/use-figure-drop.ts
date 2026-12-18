import * as React from 'react';
import { useSetAtom, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardContext } from '../../board-context';
import { MIN_BOX_NODE_SIZE } from '../../constants';
import { boardStore } from '../../store/board';
import { nodeCreationStore } from '../../store/node-creation';
import { stageStore } from '../../store/stage';
import { round } from '../../utils/geometry';
import type { Dimensions, Position } from '../../types';

export function useFigureDrop() {
	const store = useStore();
	const createFigure = useSetAtom(nodeCreationStore.createFigure);
	const setBoardMode = useSetAtom(boardStore.boardModeAtom);
	const setOpenedBoardToolbarPopover = useSetAtom(boardStore.openedBoardToolbarPopoverAtom);

	const { stageRef } = useBoardContext();

	const handleDrop = useStableCallback((event: React.DragEvent) => {
		const draggableFigureType = store.get(nodeCreationStore.draggableFigureTypeAtom);
		const { snapToPixel } = store.get(boardStore.boardSettingsAtom);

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

		const size = store.get(stageStore.visibleStageBoundsAtom).height / 5;

		nodeDimensions.width = size;
		nodeDimensions.height = size;
		nodePosition.x = position.x - nodeDimensions.width / 2;
		nodePosition.y = position.y - nodeDimensions.height / 2;

		createFigure({
			x: round(nodePosition.x, snapToPixel),
			y: round(nodePosition.y, snapToPixel),
			width: round(Math.max(nodeDimensions.width, MIN_BOX_NODE_SIZE), snapToPixel),
			height: round(Math.max(nodeDimensions.height, MIN_BOX_NODE_SIZE), snapToPixel),
			subType: draggableFigureType,
		});

		setBoardMode('selection');
		setOpenedBoardToolbarPopover(null);
	});

	return {
		handleFigureDrop: handleDrop,
	};
}
