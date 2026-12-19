import * as React from 'react';
import { useAutoScroll } from '@/shared/hooks/use-auto-scroll';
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
	scrollContainer,
}: {
	layerRowRefs: React.RefObject<Map<string, HTMLDivElement>>;
	/** Прокручиваемый viewport списка: за его пределами строки не принимают drop, а список прокручивается. */
	scrollContainer: HTMLElement | null;
}) {
	const store = useStore();
	const disabledIdsRef = React.useRef<Set<string>>(null);

	const autoScroll = useAutoScroll(() => scrollContainer);

	const resetDrag = () => {
		autoScroll.stop();
		disabledIdsRef.current = null;
		store.set(layersStore.isLayerRowsDraggingAtom, false);
		store.set(layersStore.clearDraggedLayerRowIds);
		store.set(layersStore.dropTargetAtom, null);
		store.set(layersStore.layerRowsDragPointerAtom, null);
	};

	const onStart = useStableCallback((event: useDrag.DragEvent) => {
		store.set(layersStore.isLayerRowsDraggingAtom, true);
		store.set(layersStore.layerRowsDragPointerAtom, { x: event.clientX, y: event.clientY });
	});

	const onCancel = useStableCallback(() => {
		resetDrag();
	});

	const onFinish = useStableCallback(() => {
		store.set(layersStore.moveNodesInLayers);
		resetDrag();
	});

	const handleDragMove = useStableCallback((event: useDrag.DragData) => {
		const pointer = event.currentPosition;

		store.set(layersStore.layerRowsDragPointerAtom, pointer);
		autoScroll.update(pointer);

		// Строки, ушедшие за край viewport, остаются в DOM (обрезаны или в overscan Virtuoso):
		// без этой проверки курсор над заголовком панели попадал бы в невидимую строку.
		const viewportRect = scrollContainer?.getBoundingClientRect();

		if (viewportRect && !isRectContainsPoint(viewportRect, pointer)) {
			store.set(layersStore.dropTargetAtom, null);

			return;
		}

		const tree = store.get(nodesStore.nodeTreeAtom);
		const rows = layerRowRefs.current;

		let dropTarget: layersStore.DropTarget | null = null;

		for (const [id, row] of rows) {
			if (disabledIdsRef.current?.has(id)) {
				continue;
			}

			const rect = row.getBoundingClientRect();

			if (isRectContainsPoint(rect, pointer)) {
				const relativeOffset = (pointer.y - rect.top) / rect.height;

				dropTarget = {
					id,
					position: getDropPosition(relativeOffset, tree.isContainer(id)),
				};

				break;
			}
		}

		store.set(layersStore.dropTargetAtom, dropTarget);
	});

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
