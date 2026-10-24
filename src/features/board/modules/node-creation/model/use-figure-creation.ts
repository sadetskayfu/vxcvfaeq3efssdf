import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { getVisibleStageRect, hasMinDragDistance } from '@/features/board/helpers';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useWindowSize } from '@/shared/lib/window-size';
import { useGuidelines } from '../../guidlines';
import { nodeCustomizationStore } from '../../node-customization';
import { adjustFigureSize } from '../../nodes';
import { panStore } from '../../pan';
import { useSnappable } from '../../snappable';
import { zoomStore } from '../../zoom';
import { nodeCreationStore } from './store';
import type { Dimensions } from '@/features/board/types';
import type Konva from 'konva';

export function useFigureCreation() {
	const stageZoom = useAtomValue(zoomStore.zoomAtom);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);
	const [mode, setMode] = useAtom(boardStore.modeAtom);
	const subMode = useAtomValue(boardStore.figureCreationSubModeAtom);
	const [creationRect, setCreationRect] = useAtom(nodeCreationStore.creationRectAtom);
	const [isFigureCreationFromRect, setIsFigureCreationFromRect] = useAtom(
		nodeCreationStore.isFigureCreationFromRectAtom
	);
	const defaultFigureStyles = useAtomValue(nodeCustomizationStore.defaultFigureStylesAtom);
	const createFigure = useSetAtom(nodeCreationStore.createFigure);

	const [isCreating, setIsCreating] = React.useState<boolean>(false);

	const { stageRef, invertPointToStage } = useBoardContext();
	const { applyPointSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();
	const { windowWidth, windowHeight } = useWindowSize();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0 || mode !== 'figure-creation') {
			return;
		}

		const position = stageRef.current?.getPointerPosition();

		if (!position) {
			return;
		}

		const { snappedViewportPoint } = applyPointSnap(position);

		setCreationRect({
			x1: snappedViewportPoint.x,
			x2: snappedViewportPoint.x,
			y1: snappedViewportPoint.y,
			y2: snappedViewportPoint.y,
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

		if (!isFigureCreationFromRect) {
			if (
				hasMinDragDistance(
					{ x: creationRect.x1, y: creationRect.y1 },
					{ x: position.x, y: position.y }
				)
			) {
				setIsFigureCreationFromRect(true);
			}

			return;
		}

		const { snappedViewportPoint } = applyPointSnap(position);

		if (event.ctrlKey || event.shiftKey || event.metaKey) {
			const diffX = snappedViewportPoint.x - creationRect.x1;
			const diffY = snappedViewportPoint.y - creationRect.y1;

			const maxDiff = Math.max(Math.abs(diffX), Math.abs(diffY));

			const adjustedX = creationRect.x1 + Math.sign(diffX) * maxDiff;
			const adjustedY = creationRect.y1 + Math.sign(diffY) * maxDiff;

			updateGuidelines({ viewportPoint: { x: adjustedX, y: adjustedY } });

			setCreationRect({
				...creationRect,
				x2: adjustedX,
				y2: adjustedY,
			});
		} else {
			updateGuidelines({ viewportPoint: snappedViewportPoint });

			setCreationRect({ ...creationRect, x2: snappedViewportPoint.x, y2: snappedViewportPoint.y });
		}
	});

	const handlePointerUp = useStableCallback(() => {
		if (!isCreating || !creationRect) {
			return;
		}

		const startPoint = invertPointToStage({ x: creationRect.x1, y: creationRect.y1 });
		const endPoint = invertPointToStage({ x: creationRect.x2, y: creationRect.y2 });

		const x = Math.min(startPoint.x, endPoint.x);
		const y = Math.min(startPoint.y, endPoint.y);
		const dimensions: Dimensions = {
			width: 0,
			height: 0,
		};

		if (isFigureCreationFromRect) {
			dimensions.width = Math.abs(endPoint.x - startPoint.x);
			dimensions.height = Math.abs(endPoint.y - startPoint.y);
		} else {
			const visibleStageRect = getVisibleStageRect({
				stageZoom,
				stagePosition,
				windowHeight,
				windowWidth,
			});

			dimensions.width = visibleStageRect.height / 5;
			dimensions.height = visibleStageRect.height / 5;
		}

		const adjustedSize = adjustFigureSize({
			width: dimensions.width,
			height: dimensions.height,
			strokeWidth: defaultFigureStyles.strokeWidth,
		});

		createFigure({
			x,
			y,
			width: adjustedSize.width,
			height: adjustedSize.height,
			subType: subMode,
		});

		clearGuidelines();
		setIsCreating(false);
		setIsFigureCreationFromRect(false);
		setCreationRect(null);
		setMode('selection');
	});

	React.useEffect(() => {
		if (isCreating && mode !== 'figure-creation') {
			clearGuidelines();
			setIsCreating(false);
			setIsFigureCreationFromRect(false);
			setCreationRect(null);
		}
	}, [mode, isCreating]);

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
