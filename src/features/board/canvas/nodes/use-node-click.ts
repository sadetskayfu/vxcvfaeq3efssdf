import { useSetAtom, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { isLeftClick, isRightClick } from '@/shared/utils';
import { isMultiSelectionModifer } from '../../board-shortcuts';
import { boardStore } from '../../store/board';
import { nodesStore } from '../../store/nodes';
import { getNodeById, isContainsKids } from '../../store/nodes/selectors';
import { stageStore } from '../../store/stage';
import { isContainerNode } from '../../utils/nodes';
import type Konva from 'konva';

export function useNodeClick() {
	const store = useStore();
	const selectNodes = useSetAtom(nodesStore.selectNodes);
	const setBoardContextMenuContentType = useSetAtom(boardStore.boardContextMenuContetTypeAtom);

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (isLeftClick(event.evt)) {
			event.cancelBubble = true;

			const nodeRef = event.currentTarget;
			const nodeId = nodeRef.id();
			const isContainer = isContainerNode(nodeRef);

			if (
				isContainer &&
				store.get(nodesStore.isContainsKids(nodeId)) &&
				!isMultiSelectionModifer(event.evt)
			) {
				store.set(nodesStore.clearSelectedNodes);
				return;
			}

			if (nodeId) {
				selectNodes(new Set([nodeId]), isMultiSelectionModifer(event.evt) ? 'toggle' : 'replace');
			}
		}
	});

	const handleDblClick = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (isLeftClick(event.evt) && !isMultiSelectionModifer(event.evt)) {
			event.cancelBubble = true;

			const nodeRef = event.currentTarget;
			const nodeId = nodeRef.id();
			const isContainer = isContainerNode(nodeRef);

			if (isContainer) {
				selectNodes(new Set([nodeId]), 'replace');
			}
		}
	});

	const handlePointerUp = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (isRightClick(event.evt) && !store.get(stageStore.isStageWasDraggedAtom)) {
			event.cancelBubble = true;

			const nodeId = event.currentTarget.id();

			if (nodeId) {
				const node = store.get(getNodeById(nodeId));

				if (isContainerNode(node) && store.get(isContainsKids(nodeId))) {
					setBoardContextMenuContentType('board');
				} else {
					selectNodes(new Set([nodeId]), 'replace');
					setBoardContextMenuContentType('nodes');
				}
			}
		}
	});

	return { handleClick, handleDblClick, handlePointerUp };
}
