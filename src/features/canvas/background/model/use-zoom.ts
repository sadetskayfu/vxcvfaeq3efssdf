import { useAtom, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCanvasContext } from '../../canvas-context';
import { nodeSelectionStore } from '../../node-selection';
import { nodesStore } from '../../nodes';
import { MAX_ZOOM, MIN_ZOOM, ZOOM_FACTOR } from './constants';
import { backgroundStore } from './store';
import type { Position } from '../../types';
import type Konva from 'konva';

export function useZoom(onZoomChange?: () => void) {
	const setZoom = useSetAtom(backgroundStore.zoomAtom);
	const setBackgroundPosition = useSetAtom(backgroundStore.backgroundPositionAtom);
	const [isNodesDragging] = useAtom(nodesStore.isNodesDraggingAtom);
	const [isNodesTransformating] = useAtom(nodesStore.isNodesTransformatingAtom)
	const [isBackgroundDragging] = useAtom(backgroundStore.isBackgroundDraggingAtom);
	const [isCreatingFromSelection] = useAtom(nodesStore.isCreatingFromSelectionAtom);
	const [isSelection] = useAtom(nodeSelectionStore.isSelectionAtom);

	const { stageRef } = useCanvasContext();

	const handleWheel = useStableCallback((event: Konva.KonvaEventObject<WheelEvent>) => {
		const stage = stageRef.current;

		if (
			!stage ||
			isNodesDragging ||
			isNodesTransformating ||
			isBackgroundDragging ||
			isCreatingFromSelection ||
			isSelection
		) {
			return;
		}

		onZoomChange?.();

		const pointer = stage.getPointerPosition();

		if (!pointer) {
			return;
		}

		const oldScale = stage.scaleX();

		const mousePointTo = {
			x: (pointer.x - stage.x()) / oldScale,
			y: (pointer.y - stage.y()) / oldScale,
		};
		const direction = event.evt.deltaY > 0 ? -1 : 1;

		let newScale = direction > 0 ? oldScale * ZOOM_FACTOR : oldScale / ZOOM_FACTOR;
		newScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newScale));

		const backgroundPosition: Position = {
			x: pointer.x - mousePointTo.x * newScale,
			y: pointer.y - mousePointTo.y * newScale,
		};

		setZoom(newScale);
		setBackgroundPosition(backgroundPosition);
	});

	return { handleZoomWheel: handleWheel };
}
