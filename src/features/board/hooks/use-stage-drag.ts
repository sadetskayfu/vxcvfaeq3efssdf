import * as React from 'react';
import { animate, useMotionValue } from 'framer-motion';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { boardStore } from '../store/board';
import { nodeCreationStore } from '../store/node-creation';
import { nodeSelectionStore } from '../store/node-selection';
import { nodesStore } from '../store/nodes';
import { panStore } from '../store/pan';
import { hasMinDragDistance } from '../utils/has-min-drag-distance';
import type { Position } from '@/features/board/types';
import type { AnimationPlaybackControls } from 'framer-motion';
import type Konva from 'konva';

export function useStageDrag() {
	const [isDragging, setIsDragging] = useAtom(panStore.isStageDraggingAtom);
	const [stagePosition, setStagePosition] = useAtom(panStore.stagePositionAtom);
	const setIsStageWasDragged = useSetAtom(panStore.isStageWasDraggedAtom);
	const setIsDragAnimating = useSetAtom(panStore.isStageDragAnimatingAtom);

	const isNodesDragging = useAtomValue(nodesStore.isNodesDraggingAtom);
	const isNodesTransforming = useAtomValue(nodesStore.isNodesTransformingAtom);
	const isNodeCreatingFromRect = useAtomValue(nodeCreationStore.isNodeCreatingFromRect);
	const isSelecting = useAtomValue(nodeSelectionStore.isSelectingAtom);

	const boardMode = useAtomValue(boardStore.boardModeAtom);

	const [hasPointerDown, setHasPointerDown] = React.useState<boolean>(false);
	const startCursorPositionRef = React.useRef<Position | null>(null);
	const startStagePositionRef = React.useRef<Position | null>(null);
	const animationControl = React.useRef<AnimationPlaybackControls[]>([]);

	const motionX = useMotionValue(stagePosition.x);
	const motionY = useMotionValue(stagePosition.y);

	const stopAnimation = React.useCallback(() => {
		animationControl.current.forEach(anim => anim.stop());
		animationControl.current = [];
		setIsDragAnimating(false);
	}, []);

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (
			isNodesDragging ||
			isNodesTransforming ||
			isSelecting ||
			isNodeCreatingFromRect ||
			(event.evt.button !== 0 && event.evt.button !== 2) ||
			(event.evt.button === 0 && boardMode !== 'idle')
		) {
			return;
		}

		startCursorPositionRef.current = { x: event.evt.clientX, y: event.evt.clientY };
		setHasPointerDown(true);
		setIsStageWasDragged(false);
	});

	const handlePointerMove = useStableCallback((event: PointerEvent) => {
		if (!hasPointerDown || !startCursorPositionRef.current) {
			return;
		}

		const startCursorPosition = startCursorPositionRef.current;
		const currentCursorPosition = { x: event.clientX, y: event.clientY };

		if (!isDragging) {
			if (hasMinDragDistance(startCursorPosition, currentCursorPosition)) {
				startCursorPositionRef.current = { x: currentCursorPosition.x, y: currentCursorPosition.y };
				startStagePositionRef.current = { x: stagePosition.x, y: stagePosition.y };
				animationControl.current.forEach(anim => anim.stop());
				animationControl.current = [];
				setIsDragging(true);
				setIsStageWasDragged(true);
			}

			return;
		}

		const startStagePosition = startStagePositionRef.current;

		if (!startStagePosition) {
			return;
		}

		const diffX = startCursorPosition.x - currentCursorPosition.x;
		const diffY = startCursorPosition.y - currentCursorPosition.y;
		const newX = startStagePosition.x - diffX;
		const newY = startStagePosition.y - diffY;

		motionX.set(newX);
		motionY.set(newY);
		setStagePosition({ x: newX, y: newY });
	});

	const handlePointerUp = useStableCallback(() => {
		if (hasPointerDown) {
			if (isDragging) {
				animationControl.current.forEach(anim => anim.stop());
				animationControl.current = [];
				setIsDragAnimating(true);

				const animX = animate(motionX, 0, {
					type: 'decay',
					velocity: motionX.getVelocity() * 0.3,
					timeConstant: 200,
					onUpdate: x => setStagePosition(prev => ({ ...prev, x })),
				});

				const animY = animate(motionY, 0, {
					type: 'decay',
					velocity: motionY.getVelocity() * 0.3,
					timeConstant: 200,
					onUpdate: y => setStagePosition(prev => ({ ...prev, y })),
				});

				animationControl.current = [animX, animY];

				Promise.all([animX, animY]).then(() => setIsDragAnimating(false));
			}

			startCursorPositionRef.current = null;
			startStagePositionRef.current = null;
			setIsDragging(false);
			setHasPointerDown(false);
		}
	});

	React.useEffect(() => {
		if (hasPointerDown) {
			document.addEventListener('pointermove', handlePointerMove);
			document.addEventListener('pointerup', handlePointerUp);

			return () => {
				document.removeEventListener('pointermove', handlePointerMove);
				document.removeEventListener('pointerup', handlePointerUp);
			};
		}
	}, [handlePointerMove, handlePointerUp, hasPointerDown]);

	return {
		handleStageDragPointerDown: handlePointerDown,
		stopStageDragAnimate: stopAnimation,
	};
}


