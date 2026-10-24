import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { hasMinDragDistance } from '@/features/board/helpers';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useGuidelines } from '../../guidlines';
import { getMidPoint } from '../../nodes';
import { useSnappable } from '../../snappable';
import { nodeCreationStore } from './store';
import type { LinePoint } from '../../nodes';
import type Konva from 'konva';

export function useLineCreation() {
	const [mode, setMode] = useAtom(boardStore.modeAtom);
	const [creationRect, setCreationRect] = useAtom(nodeCreationStore.creationRectAtom);
	const [isLineCreationFromRect, setIsLineCreationFromRect] = useAtom(
		nodeCreationStore.isLineCreationFromRectAtom
	);
	const createLine = useSetAtom(nodeCreationStore.createLine);

	const [isCreating, setIsCreating] = React.useState<boolean>(false);

	const { stageRef, invertPointToStage } = useBoardContext();
	const { applyPointSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0 || mode !== 'line-creation') {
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

		if (!isLineCreationFromRect) {
			if (
				hasMinDragDistance(
					{ x: creationRect.x1, y: creationRect.y1 },
					{ x: position.x, y: position.y }
				)
			) {
				setIsLineCreationFromRect(true);
			}

			return;
		}

		if (event.ctrlKey || event.shiftKey || event.metaKey) {
			const diffX = position.x - creationRect.x1;
			const diffY = position.y - creationRect.y1;

			const angle = Math.atan2(diffY, diffX);
			const snapAngle = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
			const length = Math.sqrt(diffX * diffX + diffY * diffY);

			const adjustedX = creationRect.x1 + length * Math.cos(snapAngle);
			const adjustedY = creationRect.y1 + length * Math.sin(snapAngle);

			const { snappedViewportPoint } = applyPointSnap({
				x: adjustedX,
				y: adjustedY,
			});

			updateGuidelines({ viewportPoint: snappedViewportPoint });

			setCreationRect({
				...creationRect,
				x2: snappedViewportPoint.x,
				y2: snappedViewportPoint.y,
			});
		} else {
			const { snappedViewportPoint } = applyPointSnap(position);

			updateGuidelines({ viewportPoint: snappedViewportPoint });

			setCreationRect({ ...creationRect, x2: snappedViewportPoint.x, y2: snappedViewportPoint.y });
		}
	});

	const handlePointerUp = useStableCallback(() => {
		if (!isCreating || !creationRect) {
			return;
		}

		const startPoint: LinePoint = {
			...invertPointToStage({ x: creationRect.x1, y: creationRect.y1 }),
			touched: true,
		};
		const endPoint: LinePoint = {
			...invertPointToStage({ x: creationRect.x2, y: creationRect.y2 }),
			touched: true,
		};
		const centerPoint = getMidPoint(startPoint, endPoint);
		const points: LinePoint[] = [
			startPoint,
			{ x: centerPoint.x, y: centerPoint.y, touched: false },
			endPoint,
		];

		createLine(points);

		clearGuidelines();
		setIsCreating(false);
		setIsLineCreationFromRect(false);
		setCreationRect(null);
		setMode('selection');
	});

	React.useEffect(() => {
		if (isCreating && mode !== 'line-creation') {
			clearGuidelines();
			setIsCreating(false);
			setIsLineCreationFromRect(false);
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
