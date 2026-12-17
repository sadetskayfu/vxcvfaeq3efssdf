import { useSetAtom, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { isLeftClick, isRightClick } from '@/shared/utils';
import { useBoardContext } from '../../board-context';
import { isMultiSelectionModifer } from '../../board-shortcuts';
import { boardStore } from '../../store/board';
import { nodesStore } from '../../store/nodes';
import { stageStore } from '../../store/stage';
import { findRootAncestor, isContainerNode, isEditableNode } from '../../utils/nodes';
import type Konva from 'konva';

export function useTransformerClick() {
	const store = useStore();
	const setEditableNode = useSetAtom(nodesStore.editableNodeAtom);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);
	const selectNodes = useSetAtom(nodesStore.selectNodes);
	const setBoardContextMenuContentType = useSetAtom(boardStore.boardContextMenuContetTypeAtom);

	const { stageRef } = useBoardContext();

	const handlePointerUp = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (isRightClick(event.evt) && !store.get(stageStore.isStageWasDraggedAtom)) {
			setBoardContextMenuContentType('nodes');
		}
	});

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<MouseEvent>) => {
		if (!isLeftClick(event.evt) || !stageRef.current) {
			return;
		}

		const stage = stageRef.current;
		const position = stage.getPointerPosition();

		if (!position) {
			return;
		}

		const allIntersections = stage.getAllIntersections(position);

		let nodeRef: Konva.Node | null = null;

		for (const shape of allIntersections) {
			const finded = findRootAncestor(shape);

			if (finded) {
				nodeRef = finded;
			}
		}

		if (!nodeRef) {
			return;
		}

		const selectedNodeIds = store.get(nodesStore.selectedNodeIdsAtom);
		const isMultiSelection = isMultiSelectionModifer(event.evt);
		const nodeId = nodeRef.id();

		if (selectedNodeIds.size === 1 && selectedNodeIds.has(nodeId) && !isMultiSelection) {
			if (isEditableNode(nodeRef)) {
				const nodeType = store.get(nodesStore.nodesByIdAtom).get(nodeId)?.type
				
				if (nodeType) {
					setEditableNode({ id: nodeId, nodeType });
				}
			} else if (isContainerNode(nodeRef)) {
				clearSelectedNodes();
			}
		} else {
			selectNodes(new Set([nodeId]), isMultiSelection ? 'toggle' : 'replace');
		}
	});

	return { handlePointerUp, handleClick };
}
