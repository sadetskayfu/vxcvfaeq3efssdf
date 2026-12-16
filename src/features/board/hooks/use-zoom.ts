import * as React from 'react';
import { animate, motionValue } from 'framer-motion';
import { useAtomValue, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { isInsideElement } from '@/shared/utils';
import { dragStore } from '../store/drag';
import { nodeCreationStore } from '../store/node-creation';
import { nodesStore } from '../store/nodes';
import { selectionStore } from '../store/selection';
import { stageStore } from '../store/stage';
import { transformerStore } from '../store/transformer';
import type { Position } from '@/features/board/types';
import type { AnimationPlaybackControls } from 'framer-motion';
import type Konva from 'konva';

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

export function useZoom({
	onZoomStart,
	stageRef,
	textEditorRef,
}: {
	onZoomStart?: () => void;
	stageRef: React.RefObject<Konva.Stage | null>;
	textEditorRef: React.RefObject<HTMLDivElement | null>;
}) {
	const store = useStore();
	const zoom = useAtomValue(stageStore.zoomAtom);
	const animationControlRef = React.useRef<AnimationPlaybackControls | null>(null);

	const stopZoomAnimation = useStableCallback(() => {
		if (animationControlRef.current) {
			animationControlRef.current.stop();
			animationControlRef.current = null;
		}
	});

	const startZoomAnimation = useStableCallback((targetZoom: number) => {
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

				store.set(stageStore.updatePosition, { x: newX, y: newY });
				store.set(stageStore.updateZoom, latestZoom);
			},
			onComplete: () => {
				animationControlRef.current = null;
			},
		});

		animationControlRef.current = controls;
	});

	const handleZoomWheel = useStableCallback((event: WheelEvent) => {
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
			store.get(selectionStore.isSelectingAtom) ||
			store.get(nodesStore.isLinePointDragging)
		) {
			return;
		}

		if (
			!(event.target instanceof HTMLCanvasElement) &&
			!isInsideElement(event.target, textEditorRef)
		) {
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
				? Math.ceil(zoom * stageStore.ZOOM_FACTOR * 1000) / 1000
				: Math.ceil((zoom / stageStore.ZOOM_FACTOR) * 1000) / 1000;

		newZoom = Math.max(stageStore.MIN_ZOOM, Math.min(stageStore.MAX_ZOOM, newZoom));

		const stagePosition: Position = {
			x: pointer.x - mousePointTo.x * newZoom,
			y: pointer.y - mousePointTo.y * newZoom,
		};

		store.set(stageStore.updateZoom, newZoom);
		store.set(stageStore.updatePosition, stagePosition);
	});

	const zoomOut = useStableCallback(() => {
		const zoom = store.get(stageStore.zoomAtom);

		if (zoom === stageStore.MIN_ZOOM || animationControlRef.current) {
			return;
		}

		const targetZoom = getNextStep(zoom, 'out');

		startZoomAnimation(targetZoom);
	});

	const zoomIn = useStableCallback(() => {
		const zoom = store.get(stageStore.zoomAtom);

		if (zoom === stageStore.MAX_ZOOM || animationControlRef.current) {
			return;
		}

		const targetZoom = getNextStep(zoom, 'in');

		startZoomAnimation(targetZoom);
	});

	const zoomReset = useStableCallback(() => {
		const zoom = store.get(stageStore.zoomAtom);

		if (zoom === stageStore.DEFAULT_ZOOM || animationControlRef.current) {
			return;
		}

		startZoomAnimation(stageStore.DEFAULT_ZOOM);
	});

	React.useEffect(() => {
		document.addEventListener('wheel', handleZoomWheel);

		return () => {
			document.removeEventListener('wheel', handleZoomWheel);
		};
	}, [handleZoomWheel]);

	return { zoomOut, zoomIn, zoomReset };
}
