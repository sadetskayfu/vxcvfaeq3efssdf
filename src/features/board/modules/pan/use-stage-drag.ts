import * as React from 'react';
import { animate, useMotionValue } from 'framer-motion';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { hasMinDragDistance } from '@/features/board/helpers/has-min-drag-distance';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { nodeCreationStore } from '../node-creation';
import { nodeSelectionStore } from '../node-selection';
import { nodesStore } from '../nodes';
import { panStore } from './store';
import type { Position } from '@/features/board/types';
import type { AnimationPlaybackControls } from 'framer-motion';
import type Konva from 'konva';

export function useStageDrag() {
	const [isDragging, setIsDragging] = useAtom(panStore.isStageDraggingAtom);
	const [stagePosition, setStagePosition] = useAtom(panStore.stagePositionAtom);
	const setHasStageDragged = useSetAtom(panStore.hasStageDraggedAtom);
	const setIsDragAnimating = useSetAtom(panStore.isStageDragAnimatingAtom);

	const isNodesDragging = useAtomValue(nodesStore.isNodesDraggingAtom);
	const isNodesTransformating = useAtomValue(nodesStore.isNodesTransformatingAtom);
	const isNodeCreationFromRect = useAtomValue(nodeCreationStore.isNodeCreationFromRect);
	const isSelection = useAtomValue(nodeSelectionStore.isSelectionAtom);

	const mode = useAtomValue(boardStore.modeAtom);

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
			isNodesTransformating ||
			isSelection ||
			isNodeCreationFromRect ||
			(event.evt.button !== 0 && event.evt.button !== 2) ||
			(event.evt.button === 0 && mode !== 'idle')
		) {
			return;
		}

		startCursorPositionRef.current = { x: event.evt.clientX, y: event.evt.clientY };
		setHasPointerDown(true);
		setHasStageDragged(false);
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
				setHasStageDragged(true);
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
