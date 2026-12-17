import * as React from 'react';
import { useSetAtom, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardContext } from '../../board-context';
import { useBoardHandlersContext } from '../../board-handlers-context';
import { dragStore } from '../../store/drag';
import { nodesStore } from '../../store/nodes';
import { commitDrag } from '../../utils/nodes/commit-drag';
import type Konva from 'konva';

export function useTransformerDrag() {
	const store = useStore();
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setIsNodesDragging = useSetAtom(dragStore.isNodesDraggingAtom);
	const setNodeIdsWhileDragging = useSetAtom(dragStore.nodeIdsWhileDraggingAtom);
	const isDraggingRef = React.useRef(false);

	const { transformerRef, stageRef, nodeSelectionOverlayRefs } = useBoardContext();
	const { snappingController } = useBoardHandlersContext();

	const pointerWorld = () => stageRef.current?.getRelativePointerPosition() ?? { x: 0, y: 0 };

	const stopKonvaDrag = () => {
		if (isDraggingRef.current) {
			console.log('useTransformerDrag: stopKonvaDrag');

			const transformer = transformerRef.current;

			if (transformer) {
				transformer.nodes().forEach(node => {
					if (node.isDragging()) {
						node.stopDrag();
					}
				});

				if (transformer.isDragging()) {
					transformer.stopDrag();
				}
			}
		}
	};

	const onDragCancel = useStableCallback(() => {
		setTimeout(() => {
			stopKonvaDrag();
		}, 0);
	});

	const handleDragStart = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		console.log('useTransformerDrag: handleDragStart[start]');

		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		snappingController.init()

		const nodeIds = new Set<string>();

		transformer.nodes().forEach(node => {
			const id = node.id();

			nodeIds.add(id);
		});

		store.set(dragStore.beginDrag, [...nodeIds]);
		snappingController.drag.start([...nodeIds], event.evt);

		const syncOverlays = () => {
			transformer.nodes().forEach(node => {
				const overlayRef = nodeSelectionOverlayRefs.current.get(node.id());

				overlayRef?.absolutePosition(node.absolutePosition());
			});
		};

		setNodeIdsWhileDragging(nodeIds);
		setIsNodesDragging(true);
		queueMicrotask(() => {
			syncOverlays();
		});

		isDraggingRef.current = true;
		window.addEventListener('pointerup', onDragCancel);
		window.addEventListener('pointercancel', onDragCancel);

		console.log('useTransformerDrag: handleDragStart[finish]');
	});

	const handleDragMove = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		console.log('useTransformerDrag: handleDragMove[start]');

		if (!isDraggingRef.current) {
			return;
		}

		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const nodeIdsWhileDragging = store.get(dragStore.nodeIdsWhileDraggingAtom);

		snappingController.drag.move([...nodeIdsWhileDragging], event.evt);
		store.set(dragStore.updateDropTarget, [...nodeIdsWhileDragging], pointerWorld());

		transformer.nodes().forEach(node => {
			const overlayRef = nodeSelectionOverlayRefs.current.get(node.id());
			const position = node.absolutePosition();

			overlayRef?.absolutePosition(position);
		});

		console.log('useTransformerDrag: handleDragMove[finish]');
	});

	const handleDragEnd = useStableCallback(() => {
		console.log('useTransformerDrag: handleDragEnd[start]');

		if (!isDraggingRef.current) {
			return;
		}

		snappingController.drag.end();
		setNodeIdsWhileDragging(new Set());
		setIsNodesDragging(false);
		isDraggingRef.current = false;
		window.removeEventListener('pointerup', onDragCancel);
		window.removeEventListener('pointercancel', onDragCancel);

		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const updatedNodes = commitDrag({
			nodes: store.get(nodesStore.nodesAtom),
			nodeRefs: transformer.nodes(),
			overlayRefsMap: nodeSelectionOverlayRefs.current,
			pointerWorld: pointerWorld(),
		});

		if (updatedNodes) {
			updateNodes({ nodes: updatedNodes, historyDelay: 0 });
		}

		store.set(dragStore.endDrag);

		console.log('useTransformerDrag: handleDragEnd[finish]');
	});

	return { handleDragStart, handleDragMove, handleDragEnd };
}
