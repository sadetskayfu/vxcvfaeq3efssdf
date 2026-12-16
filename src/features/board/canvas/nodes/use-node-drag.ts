import * as React from 'react';
import { useSetAtom, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardContext } from '../../board-context';
import { useBoardHandlersContext } from '../../board-handlers-context';
import { dragStore } from '../../store/drag';
import { nodesStore } from '../../store/nodes';
import { selectionStore } from '../../store/selection';
import { transformerStore } from '../../store/transformer';
import { commitDrag, isContainerNode } from '../../utils/nodes';
import type Konva from 'konva';
import { editableLineIdAtom } from '../../store/nodes/line-point-editing';

export function useNodeDrag() {
	const store = useStore();
	const setIsNodeDragging = useSetAtom(dragStore.isNodesDraggingAtom);
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setNodeIdsWhileDragging = useSetAtom(dragStore.nodeIdsWhileDraggingAtom);
	const setCandidateNodeIds = useSetAtom(selectionStore.candidateNodeIdsAtom);
	const clearCandidateNodes = useSetAtom(selectionStore.clearCandidateNodes);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);

	const isDraggingRef = React.useRef<boolean>(false);

	const { nodeSelectionOverlayRefs, stageRef } = useBoardContext();
	const { snappingController } = useBoardHandlersContext();

	const pointerWorld = () => stageRef.current?.getRelativePointerPosition() ?? { x: 0, y: 0 };

	const handleDragStart = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		console.log('use-node-drag: handleDragStart[start]');

		event.cancelBubble = true;

		const nodeRef = event.currentTarget;
		const nodeId = nodeRef.id();

		if (
			store.get(nodesStore.selectedNodeIdsAtom).has(nodeId) &&
			store.get(transformerStore.isTransformerAtom)
		) {
			return;
		}

		if (isContainerNode(nodeRef) && store.get(nodesStore.isContainsKids(nodeId))) {
			nodeRef.stopDrag();
			return;
		}

		if (store.get(editableLineIdAtom) !== nodeId) {
			clearSelectedNodes();
		}

		setCandidateNodeIds(new Set([nodeId]));
		setNodeIdsWhileDragging(new Set([nodeId]));
		setIsNodeDragging(true);
		store.set(dragStore.beginDrag, [nodeId]);

		isDraggingRef.current = true;

		console.log('use-node-drag: handleDragStart[finish]');
	});

	const handleDragMove = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		console.log('use-node-drag: handleDragMove[start]');

		if (!isDraggingRef.current) {
			return;
		}

		event.cancelBubble = true;

		const nodeRef = event.currentTarget;
		const nodeId = nodeRef.id();

		snappingController.drag.move([nodeId], event.evt);
		store.set(dragStore.updateDropTarget, [nodeId], pointerWorld());

		const overlayRef = nodeSelectionOverlayRefs.current.get(nodeId);
		const position = nodeRef.absolutePosition();

		overlayRef?.absolutePosition(position);

		console.log('use-node-drag: handleDragMove[finish]');
	});

	const handleDragEnd = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		console.log('use-node-drag: handleDragEnd[start]');

		if (!isDraggingRef.current) {
			return;
		}

		event.cancelBubble = true;

		snappingController.drag.end();

		const updatedNodes = commitDrag({
			nodes: store.get(nodesStore.nodesAtom),
			nodeRefs: [event.currentTarget],
			overlayRefsMap: nodeSelectionOverlayRefs.current,
			pointerWorld: pointerWorld(),
		});

		if (updatedNodes) {
			updateNodes({ nodes: updatedNodes, historyDelay: 0 });
		}

		store.set(dragStore.endDrag);
		clearCandidateNodes();
		setNodeIdsWhileDragging(new Set());
		setIsNodeDragging(false);

		isDraggingRef.current = false;

		console.log('use-node-drag: handleDragEnd[finish]');
	});

	return { handleDragStart, handleDragMove, handleDragEnd };
}
