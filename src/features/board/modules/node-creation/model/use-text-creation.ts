import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { hasMinDragDistance } from '@/features/board/helpers/has-min-drag-distance';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useGuidelines } from '../../guidlines';
import { nodeCustomizationStore } from '../../node-customization';
import { useSnappable } from '../../snappable';
import { zoomStore } from '../../zoom';
import { nodeCreationStore } from './store';
import type Konva from 'konva';

export function useTextCreation() {
	const [mode, setMode] = useAtom(boardStore.modeAtom);
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const [creationRect, setCreationRect] = useAtom(nodeCreationStore.creationRectAtom);
	const [isTextCreationFromRect, setIsTextCreationFromRect] = useAtom(
		nodeCreationStore.isTextCreationFromRectAtom
	);
	const createText = useSetAtom(nodeCreationStore.createText);
	const defaultTextStyles = useAtomValue(nodeCustomizationStore.defaultTextNodeStylesAtom);

	const [isCreating, setIsCreating] = React.useState<boolean>(false);

	const { stageRef, invertPointToStage } = useBoardContext();
	const { applyPointSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0 || mode !== 'text-creation') {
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

	const handlePointerMove = useStableCallback(() => {
		if (!isCreating || !creationRect) {
			return;
		}

		const position = stageRef.current?.getPointerPosition();

		if (!position) {
			return;
		}

		if (!isTextCreationFromRect) {
			if (
				hasMinDragDistance(
					{ x: creationRect.x1, y: creationRect.y1 },
					{ x: position.x, y: position.y }
				)
			) {
				setIsTextCreationFromRect(true);
			}

			return;
		}

		const textHeight =
			(defaultTextStyles.fontSize +
				defaultTextStyles.fontSize * (defaultTextStyles.lineHeight - 1)) *
			zoom;
		const adjustedY = creationRect.y1 + Math.sign(position.y - creationRect.y1) * textHeight;

		const { snappedViewportPoint } = applyPointSnap(position);

		setCreationRect({ ...creationRect, x2: snappedViewportPoint.x, y2: adjustedY });

		updateGuidelines({ viewportPoint: { x: snappedViewportPoint.x, y: adjustedY } });
	});

	const handlePointerUp = useStableCallback(() => {
		if (!isCreating || !creationRect) {
			return;
		}

		const startPoint = invertPointToStage({ x: creationRect.x1, y: creationRect.y1 });
		const endPoint = invertPointToStage({ x: creationRect.x2, y: creationRect.y2 });

		const x = Math.min(startPoint.x, endPoint.x);
		const y = Math.min(startPoint.y, endPoint.y);
		const width = Math.abs(endPoint.x - startPoint.x);
		const adjustedWidth = Math.max(width, defaultTextStyles.fontSize * 6);

		createText({ x, y, width: adjustedWidth });

		clearGuidelines();
		setIsCreating(false);
		setIsTextCreationFromRect(false);
		setCreationRect(null);
		setMode('selection');
	});

	React.useEffect(() => {
		if (isCreating && mode !== 'text-creation') {
			clearGuidelines();
			setIsCreating(false);
			setIsTextCreationFromRect(false);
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
