import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { hasMinDragDistance } from '@/features/board/helpers/has-min-drag-distance';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useGuidelines } from '../../guidlines';
import { nodeCustomizationStore } from '../../node-customization';
import { TEXT_LINE_HEIGHT } from '../../nodes';
import { useSnappable } from '../../snappable';
import { nodeCreationStore } from './store';
import type Konva from 'konva';
import { roundToStep } from '@/shared/helpers';

export function useTextCreation() {
	const [mode, setMode] = useAtom(boardStore.modeAtom);
	const [creationRect, setCreationRect] = useAtom(nodeCreationStore.creationRectAtom);
	const [isTextCreation, setIsTextCreation] = useAtom(nodeCreationStore.isTextCreationAtom);
	const createText = useSetAtom(nodeCreationStore.createText);
	const defaultTextStyles = useAtomValue(nodeCustomizationStore.defaultTextNodeStylesAtom);

	const [isCreating, setIsCreating] = React.useState<boolean>(false);

	const { stageRef, invertPointToViewport, invertPointToStage } = useBoardContext();
	const { applyPointSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

    const textHeight = defaultTextStyles.fontSize + defaultTextStyles.fontSize * (TEXT_LINE_HEIGHT - 1);

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0 || mode !== 'text') {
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

	const handlePointerMove = useStableCallback(() => {
		if (!isCreating || !creationRect) {
			return;
		}

		const position = stageRef.current?.getPointerPosition();

		if (!position) {
			return;
		}

        const stagePoint = invertPointToStage(position);

		if (!isTextCreation) {
			if (
				hasMinDragDistance(
					{ x: creationRect.x1, y: creationRect.y1 },
					{ x: stagePoint.x, y: stagePoint.y }
				)
			) {
				setIsTextCreation(true);
			}

			return;
		}

        const adjustY = creationRect.y1 + Math.sign(stagePoint.y - creationRect.y1) * textHeight
        const { y: adjustViewportY } = invertPointToViewport({x: 0, y: adjustY})
		const { snappedViewportPoint, snappedStagePoint } = applyPointSnap(position);
        
        setCreationRect({ ...creationRect, x2: snappedStagePoint.x, y2: adjustY });
		updateGuidelines({ viewportPoint: { x: snappedViewportPoint.x, y: adjustViewportY } });
		
	});

	const handlePointerUp = useStableCallback(() => {
		if (!isCreating || !creationRect) {
			return;
		}

		const x = roundToStep(Math.min(creationRect.x1, creationRect.x2), 0.01)
		const y = roundToStep(Math.min(creationRect.y1, creationRect.y2), 0.01)
        const width = roundToStep(Math.abs(creationRect.x2 - creationRect.x1), 0.01)

        createText({ x, y, width: Math.max(width, 100) });

		clearGuidelines();
		setIsCreating(false);
		setIsTextCreation(false);
		setCreationRect(null);
		setMode('selection');
	});

	React.useEffect(() => {
		if (isCreating && mode !== 'text') {
			clearGuidelines();
			setIsCreating(false);
			setIsTextCreation(false);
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

	return { handleTextCreationPointerDown: handlePointerDown };
}
