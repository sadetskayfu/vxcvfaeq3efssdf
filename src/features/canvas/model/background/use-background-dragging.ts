import * as React from 'react';
import { animate, useMotionValue } from 'framer-motion';
import { useAtom, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { hasMinDragDistance } from '../../helpers/has-min-drage-distance';
import { boardStore } from '../board';
import { nodeDraggingStore } from '../node-dragging';
import { nodeManagerStore } from '../node-manager';
import { nodeSelectionStore } from '../node-selection';
import { backgroundStore } from './store';
import type { Position } from '../../types';
import type { AnimationPlaybackControls } from 'framer-motion';
import type Konva from 'konva';

export function useBackgroundDragging() {
	const [isDragging, setIsDragging] = React.useState<boolean>(false);
	const [isRealDragging, setIsRealDragging] = useAtom(backgroundStore.isBackgroundDraggingAtom);
	const [isNodesDragging] = useAtom(nodeDraggingStore.isNodesDraggingAtom);
	const [isCreatingFromSelection] = useAtom(nodeManagerStore.isCreatingFromSelectionAtom);
	const [isSelection] = useAtom(nodeSelectionStore.isSelectionAtom);
	const [backgroundPosition, setBackgroundPosition] = useAtom(
		backgroundStore.backgroundPositionAtom
	);
	const [mode] = useAtom(boardStore.modeAtom);
	const setHasBackgroundDragged = useSetAtom(backgroundStore.hasBackgroundDraggedAtom);

	const startCursorPositionRef = React.useRef<Position | null>(null);
	const startBackgroundPositionRef = React.useRef<Position | null>(null);
	const animationControl = React.useRef<AnimationPlaybackControls[]>([]);

	const motionX = useMotionValue(backgroundPosition.x);
	const motionY = useMotionValue(backgroundPosition.y);

	const stopAnimation = React.useCallback(() => {
		animationControl.current.forEach(anim => anim.stop());
		animationControl.current = [];
	}, []);

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (
			isNodesDragging ||
			isSelection ||
			isCreatingFromSelection ||
			(event.evt.button !== 0 && event.evt.button !== 2) ||
			(event.evt.button === 0 && mode !== 'idle')
		) {
			return;
		}

		startCursorPositionRef.current = { x: event.evt.clientX, y: event.evt.clientY };
		setIsDragging(true);
		setHasBackgroundDragged(false);
	});

	const handlePointerMove = useStableCallback((event: PointerEvent) => {
		const startCursorPos = startCursorPositionRef.current;

		if (!isDragging || !startCursorPos) {
			return;
		}

		const currentCursorPos = { x: event.clientX, y: event.clientY };

		if (!isRealDragging) {
			if (hasMinDragDistance(startCursorPos, currentCursorPos)) {
				startCursorPositionRef.current = { x: currentCursorPos.x, y: currentCursorPos.y };
				startBackgroundPositionRef.current = { x: backgroundPosition.x, y: backgroundPosition.y };
				setIsRealDragging(true);
				setHasBackgroundDragged(true);
				stopAnimation();
			}

			return;
		}

		const startBackgroundPos = startBackgroundPositionRef.current;

		if (!startBackgroundPos) {
			return;
		}

		const diffX = startCursorPos.x - currentCursorPos.x;
		const diffY = startCursorPos.y - currentCursorPos.y;
		const newX = startBackgroundPos.x - diffX;
		const newY = startBackgroundPos.y - diffY;

		motionX.set(newX);
		motionY.set(newY);
		setBackgroundPosition({ x: newX, y: newY });
	});

	const handlePointerUp = useStableCallback(() => {
		if (isDragging) {
			if (isRealDragging) {
				animationControl.current.forEach(anim => anim.stop());

				animationControl.current = [
					animate(motionX, backgroundPosition.x, {
						type: 'decay',
						velocity: motionX.getVelocity() * 0.3,
						onUpdate: x => {
							setBackgroundPosition(prev => ({ ...prev, x }));
						},
					}),
					animate(motionY, backgroundPosition.y, {
						type: 'decay',
						velocity: motionY.getVelocity() * 0.3,
						onUpdate: y => {
							setBackgroundPosition(prev => ({ ...prev, y }));
						},
					}),
				];
			}

			setIsDragging(false);
			setIsRealDragging(false);
			startCursorPositionRef.current = null;
			startBackgroundPositionRef.current = null;
		}
	});

	React.useEffect(() => {
		if (isDragging) {
			document.addEventListener('pointermove', handlePointerMove);
			document.addEventListener('pointerup', handlePointerUp);

			return () => {
				document.removeEventListener('pointermove', handlePointerMove);
				document.removeEventListener('pointerup', handlePointerUp);
			};
		}
	}, [handlePointerMove, handlePointerUp, isDragging]);

	return {
		handleBackgroundDraggingPointerDown: handlePointerDown,
		stopBackgroundDraggingAnimate: stopAnimation,
	};
}
