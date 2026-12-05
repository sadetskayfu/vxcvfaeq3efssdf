import * as React from 'react';
import { animate, motionValue } from 'framer-motion';
import { useStore } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { isInsideElement } from '@/shared/utils';
import { dragStore } from '../store/drag';
import { nodeCreationStore } from '../store/node-creation';
import { selectionStore } from '../store/selection';
import { stageStore } from '../store/stage';
import { transformerStore } from '../store/transformer';
import type { Position } from '@/features/board/types';
import type { AnimationPlaybackControls } from 'framer-motion';

function getNextStep(currentZoom: number, direction: 'in' | 'out'): number {
	if (direction === 'in') {
		for (const step of stageStore.ZOOM_STEPS) {
			if (step > currentZoom) return step;
		}
		return stageStore.MAX_ZOOM;
	} else {
		for (let i = stageStore.ZOOM_STEPS.length - 1; i >= 0; i--) {
			if (stageStore.ZOOM_STEPS[i] < currentZoom) return stageStore.ZOOM_STEPS[i];
		}
		return stageStore.MIN_ZOOM;
	}
}

export function useZoom({ onZoomStart }: { onZoomStart?: () => void }) {
	const store = useStore();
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

					store.set(stageStore.stagePositionAtom, { x: newX, y: newY });
					store.set(stageStore.zoomAtom, latestZoom);
				},
				onComplete: () => {
					animationControlRef.current = null;
				},
			});

			animationControlRef.current = controls;
		},
		[onZoomStart]
	);

	const handleZoomWheel = React.useCallback(
		(event: WheelEvent) => {
			const stage = stageRef.current;

			if (event.ctrlKey) {
				return;
			}

			if (
				!stage ||
				store.get(dragStore.isNodesDraggingAtom) ||
				store.get(transformerStore.isNodesTransformingAtom) ||
				store.get(nodeCreationStore.isNodeCreatingFromRect) ||
				store.get(stageStore.isStageDraggingAtom) ||
				store.get(selectionStore.isSelectingAtom)
			) {
				return;
			}

			if (
				!(event.target instanceof HTMLCanvasElement) &&
				!isInsideElement(event.target, richTextEditorRef)
			) {
				return;
			}

			onZoomStart?.();
			stopZoomAnimation();

			const pointer = stage.getPointerPosition();

			if (!pointer) {
				return;
			}

			const zoom = store.get(stageStore.zoomAtom);

			const mousePointTo = {
				x: (pointer.x - stage.x()) / zoom,
				y: (pointer.y - stage.y()) / zoom,
			};
			const direction = event.deltaY > 0 ? -1 : 1;

			let newZoom =
				direction > 0
					? Math.ceil(zoom * stageStore.ZOOM_FACTOR * 1000) / 1000
					: Math.ceil((zoom / stageStore.ZOOM_FACTOR) * 1000) / 1000;

			newZoom = Math.max(stageStore.MIN_ZOOM, Math.min(stageStore.MAX_ZOOM, newZoom));

			const stagePosition: Position = {
				x: pointer.x - mousePointTo.x * newZoom,
				y: pointer.y - mousePointTo.y * newZoom,
			};

			store.set(stageStore.zoomAtom, newZoom);
			store.set(stageStore.stagePositionAtom, stagePosition);
		},
		[onZoomStart, startZoomAnimation]
	);

	const zoomOut = React.useCallback(() => {
		const zoom = store.get(stageStore.zoomAtom);

		if (zoom === stageStore.MIN_ZOOM || animationControlRef.current) {
			return;
		}

		const targetZoom = getNextStep(zoom, 'out');

		startZoomAnimation(targetZoom);
	}, []);

	const zoomIn = React.useCallback(() => {
		const zoom = store.get(stageStore.zoomAtom);

		if (zoom === stageStore.MAX_ZOOM || animationControlRef.current) {
			return;
		}

		const targetZoom = getNextStep(zoom, 'in');

		startZoomAnimation(targetZoom);
	}, [startZoomAnimation]);

	const zoomReset = React.useCallback(() => {
		const zoom = store.get(stageStore.zoomAtom);

		if (zoom === stageStore.DEFAULT_ZOOM || animationControlRef.current) {
			return;
		}

		startZoomAnimation(stageStore.DEFAULT_ZOOM);
	}, [startZoomAnimation]);

	React.useEffect(() => {
		document.addEventListener('wheel', handleZoomWheel);

		return () => {
			document.removeEventListener('wheel', handleZoomWheel);
		};
	}, [handleZoomWheel]);

	return { zoomOut, zoomIn, zoomReset };
}
