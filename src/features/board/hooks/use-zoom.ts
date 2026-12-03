import * as React from 'react';
import { animate, motionValue } from 'framer-motion';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { nodeCreationStore } from '../store/node-creation';
import { nodeSelectionStore } from '../store/node-selection';
import { nodesStore } from '../store/nodes';
import { panStore } from '../store/pan';
import { zoomStore } from '../store/zoom';
import type { Position } from '@/features/board/types';
import type { AnimationPlaybackControls } from 'framer-motion';
import { isInsideElement } from '@/shared/utils';

function getNextStep(currentZoom: number, direction: 'in' | 'out'): number {
	if (direction === 'in') {
		for (const step of zoomStore.ZOOM_STEPS) {
			if (step > currentZoom) return step;
		}
		return zoomStore.MAX_ZOOM;
	} else {
		for (let i = zoomStore.ZOOM_STEPS.length - 1; i >= 0; i--) {
			if (zoomStore.ZOOM_STEPS[i] < currentZoom) return zoomStore.ZOOM_STEPS[i];
		}
		return zoomStore.MIN_ZOOM;
	}
}

export function useZoom({ onZoomStart }: { onZoomStart?: () => void }) {
	const [zoom, setZoom] = useAtom(zoomStore.zoomAtom);
	const setStagePosition = useSetAtom(panStore.stagePositionAtom);
	const isStageDragging = useAtomValue(panStore.isStageDraggingAtom);

	const isNodesDragging = useAtomValue(nodesStore.isNodesDraggingAtom);
	const isNodesTransforming = useAtomValue(nodesStore.isNodesTransformingAtom);
	const isNodeCreatingFromRect = useAtomValue(nodeCreationStore.isNodeCreatingFromRect);

	const isSelecting = useAtomValue(nodeSelectionStore.isSelectingAtom);

	const animationControlRef = React.useRef<AnimationPlaybackControls | null>(null);

	const { stageRef, richTextEditorRef } = useBoardContext();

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

					setStagePosition({ x: newX, y: newY });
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

		if (event.ctrlKey) {
			return;
		}

		if (
			!stage ||
			isNodesDragging ||
			isNodesTransforming ||
			isNodeCreatingFromRect ||
			isStageDragging ||
			isSelecting
		) {
			return;
		}

		if (!(event.target instanceof HTMLCanvasElement) && !isInsideElement(event.target, richTextEditorRef)) {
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
				? Math.ceil(zoom * zoomStore.ZOOM_FACTOR * 1000) / 1000
				: Math.ceil((zoom / zoomStore.ZOOM_FACTOR) * 1000) / 1000;

		newZoom = Math.max(zoomStore.MIN_ZOOM, Math.min(zoomStore.MAX_ZOOM, newZoom));

		const stagePosition: Position = {
			x: pointer.x - mousePointTo.x * newZoom,
			y: pointer.y - mousePointTo.y * newZoom,
		};

		setZoom(newZoom);
		setStagePosition(stagePosition);
	});

	const handleZoomOut = useStableCallback(() => {
		if (zoom === zoomStore.MIN_ZOOM || animationControlRef.current) {
			return;
		}

		const targetZoom = getNextStep(zoom, 'out');

		startZoomAnimation(targetZoom);
	});

	const handleZoomIn = useStableCallback(() => {
		if (zoom === zoomStore.MAX_ZOOM || animationControlRef.current) {
			return;
		}

		const targetZoom = getNextStep(zoom, 'in');

		startZoomAnimation(targetZoom);
	});

	const handleZoomReset = useStableCallback(() => {
		if (zoom === zoomStore.DEFAULT_ZOOM || animationControlRef.current) {
			return;
		}

		startZoomAnimation(zoomStore.DEFAULT_ZOOM);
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
