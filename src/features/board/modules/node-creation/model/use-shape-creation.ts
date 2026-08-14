import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { hasMinDragDistance } from '@/features/board/helpers/has-min-drag-distance';
import { isShapeMode } from '@/features/board/helpers/is-shape-mode';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useGuidelines } from '../../guidlines';
import { nodeCustomizationStore } from '../../node-customization';
import { adjustShapeSize } from '../../nodes';
import { useSnappable } from '../../snappable';
import { nodeCreationStore } from './store';
import type Konva from 'konva';
import { roundToStep } from '@/shared/helpers';

export function useShapeCreation() {
	const [mode, setMode] = useAtom(boardStore.modeAtom);
	const [creationRect, setCreationRect] = useAtom(nodeCreationStore.creationRectAtom);
	const [isShapeCreation, setIsShapeCreation] = useAtom(nodeCreationStore.isShapeCreationAtom);
	const createRectangle = useSetAtom(nodeCreationStore.createRectangle);
	const createEllispe = useSetAtom(nodeCreationStore.createEllipse);
	const defaultShapeStyles = useAtomValue(nodeCustomizationStore.defaultShapeStylesAtom);

	const [isCreating, setIsCreating] = React.useState<boolean>(false);

	const { stageRef, invertPointToViewport, invertPointToStage } = useBoardContext();
	const { applyPointSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0 || !isShapeMode(mode)) {
			return;
		}

		const position = stageRef.current?.getPointerPosition();

		if (!position) {
			return;
		}

		const { snappedStagePoint } = applyPointSnap(position);

		setCreationRect({
			x1: snappedStagePoint.x,
			x2: snappedStagePoint.x,
			y1: snappedStagePoint.y,
			y2: snappedStagePoint.y,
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

		if (!isShapeCreation) {
			const stagePoint = invertPointToStage(position);

			if (
				hasMinDragDistance(
					{ x: creationRect.x1, y: creationRect.y1 },
					{ x: stagePoint.x, y: stagePoint.y }
				)
			) {
				setIsShapeCreation(true);
			}

			return;
		}

		const { snappedViewportPoint, snappedStagePoint } = applyPointSnap(position);

		if (event.ctrlKey || event.shiftKey || event.metaKey) {
			const viewportStartPoint = invertPointToViewport({
				x: creationRect.x1,
				y: creationRect.y1,
			});
			const diffX = snappedViewportPoint.x - viewportStartPoint.x;
			const diffY = snappedViewportPoint.y - viewportStartPoint.y;

			const maxDiff = Math.max(Math.abs(diffX), Math.abs(diffY));

			const adjustedX = viewportStartPoint.x + Math.sign(diffX) * maxDiff;
			const adjustedY = viewportStartPoint.y + Math.sign(diffY) * maxDiff;

			updateGuidelines({ viewportPoint: { x: adjustedX, y: adjustedY } });

			const adjustedStagePoint = invertPointToStage({ x: adjustedX, y: adjustedY });

			setCreationRect({
				...creationRect,
				x2: adjustedStagePoint.x,
				y2: adjustedStagePoint.y,
			});
		} else {
			updateGuidelines({ viewportPoint: snappedViewportPoint });
			setCreationRect({ ...creationRect, x2: snappedStagePoint.x, y2: snappedStagePoint.y });
		}
	});

	const handlePointerUp = useStableCallback(() => {
		if (!isCreating || !creationRect) {
			return;
		}

		const x = roundToStep(Math.min(creationRect.x1, creationRect.x2), 0.01)
		const y = roundToStep(Math.min(creationRect.y1, creationRect.y2), 0.01)
		const strokeWidth = defaultShapeStyles.strokeWidth;

		const { width, height } = adjustShapeSize({
			width: roundToStep(Math.abs(creationRect.x2 - creationRect.x1), 0.01),
			height: roundToStep(Math.abs(creationRect.y2 - creationRect.y1), 0.01),
			strokeWidth,
		});

		if (mode === 'rectangle') {
			createRectangle({ x, y, width, height });
		}
		if (mode === 'ellipse') {
			createEllispe({
				x: x,
				y: y,
				radiusX: roundToStep( width / 2, 0.01),
				radiusY: roundToStep(height / 2, 0.01),
			});
		}

		clearGuidelines();
		setIsCreating(false);
		setIsShapeCreation(false);
		setCreationRect(null);
		setMode('selection');
	});

	React.useEffect(() => {
		if (isCreating && !isShapeMode(mode)) {
			clearGuidelines();
			setIsCreating(false);
			setIsShapeCreation(false);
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

	return { handleShapeCreationPointerDown: handlePointerDown };
}
