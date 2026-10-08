import * as React from 'react';
import { animate, useMotionValue } from 'framer-motion';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { hasMinDragDistance } from '@/features/board/helpers/has-min-drag-distance';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { usePanLimits } from '../../map/model/use-pan-limits';
import { nodeSelectionStore } from '../../node-selection';
import { nodesStore } from '../../nodes';
import { backgroundStore } from './store';
import type { Position } from '@/features/board/types';
import type { AnimationPlaybackControls } from 'framer-motion';
import type Konva from 'konva';
import { nodeCreationStore } from '../../node-creation';

export function useBackgroundDrag() {
	const [isDragging, setIsDragging] = useAtom(backgroundStore.isBackgroundDraggingAtom);
	const [backgroundPosition, setBackgroundPosition] = useAtom(
		backgroundStore.backgroundPositionAtom
	);
	const setHasBackgroundDragged = useSetAtom(backgroundStore.hasBackgroundDraggedAtom);
	const [isDragAnimating, setIsDragAnimating] = useAtom(
		backgroundStore.isBackgroundDragAnimatingAtom
	);

	const isNodesDragging = useAtomValue(nodesStore.isNodesDraggingAtom);
	const isNodesTransformating = useAtomValue(nodesStore.isNodesTransformatingAtom);
	const isNodeCreation = useAtomValue(nodeCreationStore.isNodeCreation);

	const isSelection = useAtomValue(nodeSelectionStore.isSelectionAtom);

	const mode = useAtomValue(boardStore.modeAtom);

	const { clampPosition } = usePanLimits();

	const [hasPointerDown, setHasPointerDown] = React.useState<boolean>(false);
	const startCursorPositionRef = React.useRef<Position | null>(null);
	const startBackgroundPositionRef = React.useRef<Position | null>(null);
	const animationControl = React.useRef<AnimationPlaybackControls[]>([]);

	const motionX = useMotionValue(backgroundPosition.x);
	const motionY = useMotionValue(backgroundPosition.y);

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
			isNodeCreation ||
			(event.evt.button !== 0 && event.evt.button !== 2) ||
			(event.evt.button === 0 && mode !== 'idle')
		) {
			return;
		}

		startCursorPositionRef.current = { x: event.evt.clientX, y: event.evt.clientY };
		setHasPointerDown(true);
		setHasBackgroundDragged(false);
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
				startBackgroundPositionRef.current = { x: backgroundPosition.x, y: backgroundPosition.y };
				animationControl.current.forEach(anim => anim.stop());
				animationControl.current = [];
				setIsDragging(true);
				setHasBackgroundDragged(true);
			}

			return;
		}

		const startBackgroundPosition = startBackgroundPositionRef.current;

		if (!startBackgroundPosition) {
			return;
		}

		const diffX = startCursorPosition.x - currentCursorPosition.x;
		const diffY = startCursorPosition.y - currentCursorPosition.y;
		const newX = startBackgroundPosition.x - diffX;
		const newY = startBackgroundPosition.y - diffY;
		const clampedPosition = clampPosition({ x: newX, y: newY });

		motionX.set(clampedPosition.x);
		motionY.set(clampedPosition.y);
		setBackgroundPosition(clampedPosition);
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
					onUpdate: x => setBackgroundPosition(prev => clampPosition({ ...prev, x })),
				});

				const animY = animate(motionY, 0, {
					type: 'decay',
					velocity: motionY.getVelocity() * 0.3,
					timeConstant: 200,
					onUpdate: y => setBackgroundPosition(prev => clampPosition({ ...prev, y })),
				});

				animationControl.current = [animX, animY];

				Promise.all([animX, animY]).then(() => setIsDragAnimating(false));
			}

			startCursorPositionRef.current = null;
			startBackgroundPositionRef.current = null;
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

	// The board position can change without the pointer (pan limits, board
	// switching, zoom). Keep the motion values in sync so the inertia animation
	// does not start from a stale position.
	React.useEffect(() => {
		if (isDragging || isDragAnimating) {
			return;
		}

		motionX.set(backgroundPosition.x);
		motionY.set(backgroundPosition.y);
	}, [backgroundPosition, isDragging, isDragAnimating]);

	return {
		handleBackgroundDragPointerDown: handlePointerDown,
		stopBackgroundDragAnimate: stopAnimation,
	};
}
