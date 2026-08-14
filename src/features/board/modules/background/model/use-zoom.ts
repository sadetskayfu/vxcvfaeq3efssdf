import * as React from 'react';
import { animate, motionValue } from 'framer-motion';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { nodeCreationStore } from '../../node-creation';
import { nodeSelectionStore } from '../../node-selection';
import { nodesStore } from '../../nodes';
import { DEFAULT_ZOOM, MAX_ZOOM, MIN_ZOOM, ZOOM_FACTOR, ZOOM_STEPS } from './constants';
import { backgroundStore } from './store';
import type { BoardContext } from '@/features/board/board-context';
import type { Position } from '@/features/board/types';
import type { AnimationPlaybackControls } from 'framer-motion';

function getNextStep(currentZoom: number, direction: 'in' | 'out'): number {
	if (direction === 'in') {
		for (const step of ZOOM_STEPS) {
			if (step > currentZoom) return step;
		}
		return MAX_ZOOM;
	} else {
		for (let i = ZOOM_STEPS.length - 1; i >= 0; i--) {
			if (ZOOM_STEPS[i] < currentZoom) return ZOOM_STEPS[i];
		}
		return MIN_ZOOM;
	}
}

export function useZoom({
	stageRef,
	isEditableElement,
	onZoomStart,
}: {
	onZoomStart?: () => void;
} & Pick<BoardContext, 'stageRef' | 'isEditableElement'>) {
	const [zoom, setZoom] = useAtom(backgroundStore.zoomAtom);
	const setBackgroundPosition = useSetAtom(backgroundStore.backgroundPositionAtom);
	const isBackgroundDragging = useAtomValue(backgroundStore.isBackgroundDraggingAtom);

	const isNodesDragging = useAtomValue(nodesStore.isNodesDraggingAtom);
	const isNodesTransformating = useAtomValue(nodesStore.isNodesTransformatingAtom);
	const isNodeCreation = useAtomValue(nodeCreationStore.isNodeCreation);

	const isSelection = useAtomValue(nodeSelectionStore.isSelectionAtom);

	const animationControlRef = React.useRef<AnimationPlaybackControls | null>(null);

	const stopZoomAnimation = React.useCallback(() => {
		if (animationControlRef.current) {
			animationControlRef.current.stop();
			animationControlRef.current = null;
		}
	}, []);

	const startZoomAnimation = React.useCallback(
		(targetZoom: number) => {
			const stage = stageRef.current;

			if (!stage) {
				return;
			}

			onZoomStart?.();
			stopZoomAnimation();

			const container = stage.container();
			const centerX = container.offsetWidth / 2;
			const centerY = container.offsetHeight / 2;

			const currentX = stage.x();
			const currentY = stage.y();
			const currentZoom = stage.scaleX();

			const worldX = (centerX - currentX) / currentZoom;
			const worldY = (centerY - currentY) / currentZoom;

			const zoomMV = motionValue(currentZoom);

			const controls = animate(zoomMV, targetZoom, {
				type: 'tween',
				duration: 0.15,
				onUpdate: (latestZoom: number) => {
					const newX = centerX - worldX * latestZoom;
					const newY = centerY - worldY * latestZoom;

					setBackgroundPosition({ x: newX, y: newY });
					setZoom(latestZoom);
				},
				onComplete: () => {
					animationControlRef.current = null;
				},
			});

			animationControlRef.current = controls;
		},
		[onZoomStart]
	);

	const handleZoomWheel = useStableCallback((event: WheelEvent) => {
		const stage = stageRef.current;

		if (
			!stage ||
			isNodesDragging ||
			isNodesTransformating ||
			isNodeCreation ||
			isBackgroundDragging ||
			isSelection
		) {
			return;
		}

		console.log(event.target);

		if (!(event.target instanceof HTMLCanvasElement) && !isEditableElement(event.target)) {
			return;
		}

		onZoomStart?.();
		stopZoomAnimation();

		const pointer = stage.getPointerPosition();

		if (!pointer) {
			return;
		}

		const mousePointTo = {
			x: (pointer.x - stage.x()) / zoom,
			y: (pointer.y - stage.y()) / zoom,
		};
		const direction = event.deltaY > 0 ? -1 : 1;

		let newZoom =
			direction > 0
				? Math.ceil(zoom * ZOOM_FACTOR * 1000) / 1000
				: Math.ceil((zoom / ZOOM_FACTOR) * 1000) / 1000;

		newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom));

		const backgroundPosition: Position = {
			x: pointer.x - mousePointTo.x * newZoom,
			y: pointer.y - mousePointTo.y * newZoom,
		};

		setZoom(newZoom);
		setBackgroundPosition(backgroundPosition);
	});

	const handleZoomOut = useStableCallback(() => {
		if (zoom === MIN_ZOOM || animationControlRef.current) {
			return;
		}

		const targetZoom = getNextStep(zoom, 'out');

		startZoomAnimation(targetZoom);
	});

	const handleZoomIn = useStableCallback(() => {
		if (zoom === MAX_ZOOM || animationControlRef.current) {
			return;
		}

		const targetZoom = getNextStep(zoom, 'in');

		startZoomAnimation(targetZoom);
	});

	const handleZoomReset = useStableCallback(() => {
		if (zoom === DEFAULT_ZOOM || animationControlRef.current) {
			return;
		}

		startZoomAnimation(DEFAULT_ZOOM);
	});

	React.useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			const isCtrl = event.ctrlKey || event.metaKey;

			if (!isCtrl) {
				return;
			}

			switch (event.key) {
				case '=':
				case '+':
					event.preventDefault();
					handleZoomIn();
					break;
				case '-':
					event.preventDefault();
					handleZoomOut();
					break;
				case '0':
					event.preventDefault();
					handleZoomReset();
					break;
			}
		};

		document.addEventListener('keydown', handleKeyDown);

		return () => {
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [handleZoomIn, handleZoomOut, handleZoomReset]);

	React.useEffect(() => {
		document.addEventListener('wheel', handleZoomWheel);

		return () => {
			document.removeEventListener('wheel', handleZoomWheel);
		};
	}, [handleZoomWheel]);

	return { handleZoomIn, handleZoomOut };
}
