import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { nodeDraggingStore } from '../node-dragging';
import { nodeManagerStore } from '../node-manager';
import { nodeSelectionStore } from '../node-selection';
import { MAX_ZOOM, MIN_ZOOM, ZOOM_FACTOR } from './constants';
import { backgroundStore } from './store';
import type { Position, StageRefType } from '../../types';
import type Konva from 'konva';

export function useZoom(stageRef: StageRefType) {
	const setZoom = useSetAtom(backgroundStore.zoomAtom);
	const setBackgroundPosition = useSetAtom(backgroundStore.backgroundPositionAtom);
	const [isNodesDragging] = useAtom(nodeDraggingStore.isNodesDraggingAtom);
	const [isBackgroundDragging] = useAtom(backgroundStore.isBackgroundDraggingAtom);
	const [isCreatingFromSelection] = useAtom(nodeManagerStore.isCreatingFromSelectionAtom);
	const [isSelection] = useAtom(nodeSelectionStore.isSelectionAtom);

	const handleWheel = React.useCallback(
		(event: Konva.KonvaEventObject<WheelEvent>) => {
			const stage = stageRef.current;

			if (!stage || isNodesDragging || isBackgroundDragging || isCreatingFromSelection || isSelection) {
				return;
			}

			event.evt.preventDefault();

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
		},
		[stageRef, isNodesDragging, isBackgroundDragging, isCreatingFromSelection, isSelection]
	);

	return { handleZoomWheel: handleWheel };
}
