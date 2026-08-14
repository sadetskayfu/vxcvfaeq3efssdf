import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { hasMinDragDistance } from '@/features/board/helpers/has-min-drag-distance';
import { isLineMode } from '@/features/board/helpers/is-line-mode';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useGuidelines } from '../../guidlines';
import { getMidPoint, type LinePoint } from '../../nodes';
import { useSnappable } from '../../snappable';
import { nodeCreationStore } from './store';
import type Konva from 'konva';

export function useLineCreation() {
	const [mode, setMode] = useAtom(boardStore.modeAtom);
	const [creationRect, setCreationRect] = useAtom(nodeCreationStore.creationRectAtom);
	const [isLineCreation, setIsLineCreation] = useAtom(nodeCreationStore.isLineCreationAtom);
	const createArrow = useSetAtom(nodeCreationStore.createArrow);
	const createLine = useSetAtom(nodeCreationStore.createLine);

	const [isCreating, setIsCreating] = React.useState<boolean>(false);

	const { stageRef, invertPointToStage, invertPointToViewport } = useBoardContext();
	const { applyPointSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0 || !isLineMode(mode)) {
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

		if (!isLineCreation) {
            const stagePoint = invertPointToStage(position);

			if (
				hasMinDragDistance(
					{ x: creationRect.x1, y: creationRect.y1 },
					{ x: stagePoint.x, y: stagePoint.y }
				)
			) {
				setIsLineCreation(true);
			}

			return;
		}

		if (event.ctrlKey || event.shiftKey || event.metaKey) {
            const viewportStartPoint = invertPointToViewport({
				x: creationRect.x1,
				y: creationRect.y1,
			});

			const diffX = position.x - viewportStartPoint.x;
			const diffY = position.y - viewportStartPoint.y;

			const angle = Math.atan2(diffY, diffX);
			const snapAngle = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
			const length = Math.sqrt(diffX * diffX + diffY * diffY);

			const adjustedX = viewportStartPoint.x + length * Math.cos(snapAngle);
			const adjustedY = viewportStartPoint.y + length * Math.sin(snapAngle);

            const { snappedViewportPoint, snappedStagePoint } = applyPointSnap({ x: adjustedX, y: adjustedY })

            updateGuidelines({viewportPoint: snappedViewportPoint})
			setCreationRect({
				...creationRect,
				x2: snappedStagePoint.x,
				y2: snappedStagePoint.y
			});
		} else {
            const { snappedViewportPoint, snappedStagePoint } = applyPointSnap(position);

			updateGuidelines({ viewportPoint: snappedViewportPoint });
			setCreationRect({ ...creationRect, x2: snappedStagePoint.x, y2: snappedStagePoint.y });
		}
	});

	const handlePointerUp = useStableCallback(() => {
		if (!isCreating || !creationRect) {
			return;
		}

		const startPoint: LinePoint = { x: creationRect.x1, y: creationRect.y1, touched: true };
		const endPoint: LinePoint = { x: creationRect.x2, y: creationRect.y2, touched: true };
		const centerPoint = getMidPoint(startPoint, endPoint);
		const points: LinePoint[] = [
			startPoint,
			{ x: centerPoint.x, y: centerPoint.y, touched: false },
			endPoint,
		];

		if (mode === 'line') {
			createLine(points);
		}
		if (mode === 'arrow') {
			createArrow(points);
		}

		clearGuidelines();
		setIsCreating(false);
		setIsLineCreation(false);
		setCreationRect(null);
		setMode('selection');
	});

	React.useEffect(() => {
		if (isCreating && !isLineMode(mode)) {
			clearGuidelines();
			setIsCreating(false);
			setIsLineCreation(false);
			setCreationRect(null);
		}
	}, [isCreating, mode]);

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
