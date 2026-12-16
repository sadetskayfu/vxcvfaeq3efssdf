import * as React from 'react';
import { useDrag } from '@/shared/hooks/use-drag';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useStore } from 'jotai';
import { nodesStore } from '../store/nodes';
import { layersStore } from '../store/layers';
import { isRectContainsPoint } from '../utils/geometry';

function getDropPosition(offset: number, container: boolean): layersStore.DropPosition {
	if (container) {
		if (offset <= 0.25) {
			return 'above';
		}

		if (offset >= 0.75) {
			return 'below';
		}

		return 'inside';
	}

	return offset < 0.5 ? 'above' : 'below';
}

export function useLayersDrag({
	layerRowRefs,
}: {
	layerRowRefs: React.RefObject<Map<string, HTMLDivElement>>;
}) {
	const store = useStore();
	const disabledIdsRef = React.useRef<Set<string>>(null);

	const onStart = React.useCallback(() => {
		store.set(layersStore.isLayerRowsDraggingAtom, true);
	}, []);

	const onCancel = React.useCallback(() => {
		disabledIdsRef.current = null;
		store.set(layersStore.isLayerRowsDraggingAtom, false);
		store.set(layersStore.clearDraggedLayerRowIds);
		store.set(layersStore.dropTargetAtom, null);
	}, [])

	const onFinish = React.useCallback(() => {
		disabledIdsRef.current = null;
		store.set(layersStore.moveNodesInLayers);
		store.set(layersStore.isLayerRowsDraggingAtom, false);
		store.set(layersStore.clearDraggedLayerRowIds);
		store.set(layersStore.dropTargetAtom, null);
	}, []);

	const handleDragMove = React.useCallback((event: useDrag.DragData) => {
		const tree = store.get(nodesStore.nodeTreeAtom);
		const rows = layerRowRefs.current;

		let dropTarget: layersStore.DropTarget | null = null;

		for (const [id, row] of rows) {
			if (disabledIdsRef.current?.has(id)) {
				continue;
			}

			const rect = row.getBoundingClientRect();

			if (isRectContainsPoint(rect, event.currentPosition)) {
				const relativeOffset = (event.currentPosition.y - rect.top) / rect.height;

				dropTarget = {
					id,
					position: getDropPosition(relativeOffset, tree.isContainer(id)),
				};

				break;
			}
		}

		store.set(layersStore.dropTargetAtom, dropTarget);
	}, []);

	const { hasPointerDown, dragStart, dragMove, dragEnd } = useDrag({
		onDragStart: onStart,
		onDragEnd: onFinish,
		onDragCancel: onCancel,
		onDragMove: handleDragMove,
	});

	const handlePointerDown = useStableCallback((event: React.PointerEvent, id: string) => {
		const tree = store.get(nodesStore.nodeTreeAtom);
		const isSelected = store.get(nodesStore.isNodeSelected(id));

		const ids = isSelected
			? new Set([...store.get(nodesStore.selectedNodeIdsAtom), id])
			: new Set([id]);
		const descendantIds = new Set<string>();

		ids.forEach(id => {
			tree.descendants(id).forEach(descendantId => {
				descendantIds.add(descendantId);
			});
		});

		const draggedIds = new Set([...ids, ...descendantIds]);
		const disabledIds = new Set<string>([...draggedIds]);

		draggedIds.forEach(draggedId => {
			const closestAncestor = tree.ancestors(draggedId)[0];

			if (closestAncestor) {
				disabledIds.add(closestAncestor);
			}
		});

		store.set(layersStore.draggedLayerRowIdsAtom, draggedIds);
		disabledIdsRef.current = disabledIds;

		dragStart(event);
	});

	React.useEffect(() => {
		if (hasPointerDown) {
			document.addEventListener('pointermove', dragMove);
			document.addEventListener('pointerup', dragEnd);

			return () => {
				document.removeEventListener('pointermove', dragMove);
				document.removeEventListener('pointerup', dragEnd);
			};
		}
	}, [hasPointerDown, dragMove, dragEnd]);

	return { handlePointerDown };
}
