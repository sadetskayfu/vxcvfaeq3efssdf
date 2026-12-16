import * as React from 'react';
import { animate, useMotionValue } from 'framer-motion';
import { useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { boardStore } from '../store/board';
import { dragStore } from '../store/drag';
import { nodeCreationStore } from '../store/node-creation';
import { selectionStore } from '../store/selection';
import { stageStore } from '../store/stage';
import { transformerStore } from '../store/transformer';
import { hasMinDragDistance } from '../utils/geometry';
import type { Position } from '@/features/board/types';
import type { AnimationPlaybackControls } from 'framer-motion';
import type Konva from 'konva';
import { nodesStore } from '../store/nodes';

export function useStageDrag() {
	const store = useStore();
	const [hasPointerDown, setHasPointerDown] = React.useState<boolean>(false);
	const startCursorPositionRef = React.useRef<Position | null>(null);
	const startStagePositionRef = React.useRef<Position | null>(null);
	const animationControl = React.useRef<AnimationPlaybackControls[]>([]);

	const motionX = useMotionValue(store.get(stageStore.stagePositionAtom).x);
	const motionY = useMotionValue(store.get(stageStore.stagePositionAtom).y);

	const stopAnimation = React.useCallback(() => {
		animationControl.current.forEach(anim => anim.stop());
		animationControl.current = [];
		store.set(stageStore.isStageDragAnimatingAtom, false);
	}, []);

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (
			store.get(dragStore.isNodesDraggingAtom) ||
			store.get(transformerStore.isNodesTransformingAtom) ||
			store.get(nodeCreationStore.isNodeCreatingFromRect) ||
			store.get(selectionStore.isSelectingAtom) ||
			store.get(nodesStore.isLinePointDragging) ||
			(event.evt.button !== 0 && event.evt.button !== 2) ||
			(event.evt.button === 0 && store.get(boardStore.boardModeAtom) !== 'idle')
		) {
			return;
		}

		startCursorPositionRef.current = { x: event.evt.clientX, y: event.evt.clientY };
		setHasPointerDown(true);
		store.set(stageStore.isStageWasDraggedAtom, false);
	});

	const handlePointerMove = useStableCallback((event: PointerEvent) => {
		if (!hasPointerDown || !startCursorPositionRef.current) {
			return;
		}

		const startCursorPosition = startCursorPositionRef.current;
		const currentCursorPosition = { x: event.clientX, y: event.clientY };

		if (!store.get(stageStore.isStageDraggingAtom)) {
			if (hasMinDragDistance(startCursorPosition, currentCursorPosition)) {
				const stagePosition = store.get(stageStore.stagePositionAtom);

				startCursorPositionRef.current = {
					x: currentCursorPosition.x,
					y: currentCursorPosition.y,
				};
				startStagePositionRef.current = { x: stagePosition.x, y: stagePosition.y };
				animationControl.current.forEach(anim => anim.stop());
				animationControl.current = [];
				store.set(stageStore.isStageDraggingAtom, true);
				store.set(stageStore.isStageWasDraggedAtom, true);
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
		store.set(stageStore.updatePosition, { x: newX, y: newY });
	});

	const handlePointerUp = useStableCallback(() => {
		if (hasPointerDown) {
			if (store.get(stageStore.isStageDraggingAtom)) {
				animationControl.current.forEach(anim => anim.stop());
				animationControl.current = [];
				store.set(stageStore.isStageDragAnimatingAtom, true);

				const animX = animate(motionX, 0, {
					type: 'decay',
					velocity: motionX.getVelocity() * 0.3,
					timeConstant: 200,
					onUpdate: x => store.set(stageStore.updatePosition, prev => ({ ...prev, x })),
				});

				const animY = animate(motionY, 0, {
					type: 'decay',
					velocity: motionY.getVelocity() * 0.3,
					timeConstant: 200,
					onUpdate: y => store.set(stageStore.updatePosition, prev => ({ ...prev, y })),
				});

				animationControl.current = [animX, animY];

				Promise.all([animX, animY]).then(() =>
					store.set(stageStore.isStageDragAnimatingAtom, false)
				);
			}

			startCursorPositionRef.current = null;
			startStagePositionRef.current = null;
			store.set(stageStore.isStageDraggingAtom, false);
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
