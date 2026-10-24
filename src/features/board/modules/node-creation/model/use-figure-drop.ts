import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { getVisibleStageRect } from '@/features/board/helpers';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useWindowSize } from '@/shared/lib/window-size';
import { nodeCustomizationStore } from '../../node-customization';
import { adjustFigureSize } from '../../nodes';
import { panStore } from '../../pan';
import { zoomStore } from '../../zoom';
import { nodeCreationStore } from './store';
import type Konva from 'konva';

export function useFigureDrop(stageRef: React.RefObject<Konva.Stage | null>) {
	const stageZoom = useAtomValue(zoomStore.zoomAtom);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);
	const defaultFigureStyles = useAtomValue(nodeCustomizationStore.defaultFigureStylesAtom);
	const draggableFigureType = useAtomValue(nodeCreationStore.draggableFigureTypeAtom);
	const createFigure = useSetAtom(nodeCreationStore.createFigure);
	const setMode = useSetAtom(boardStore.modeAtom);
	const setOpenedPopover = useSetAtom(boardStore.openedPopoverAtom);

	const { windowWidth, windowHeight } = useWindowSize();

	const handleDrop = useStableCallback((event: React.DragEvent) => {
		if (draggableFigureType === null) {
			return;
		}

		stageRef.current?.setPointersPositions(event);

		const position = stageRef.current?.getRelativePointerPosition();

		if (!position) {
			return;
		}

		const visibleStageRect = getVisibleStageRect({
			stageZoom,
			stagePosition,
			windowHeight,
			windowWidth,
		});

		const size = visibleStageRect.height / 5;

		const adjustedSize = adjustFigureSize({
			width: size,
			height: size,
			strokeWidth: defaultFigureStyles.strokeWidth,
		});

		const x = position.x - adjustedSize.width / 2;
		const y = position.y - adjustedSize.height / 2;

		createFigure({
			x,
			y,
			width: adjustedSize.width,
			height: adjustedSize.height,
			subType: draggableFigureType,
		});

		setMode('selection');
		setOpenedPopover(null);
	});

	return {
		handleFigureDrop: handleDrop,
	};
}
