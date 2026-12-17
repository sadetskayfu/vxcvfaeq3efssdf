import * as React from 'react';
import { useSetAtom, useStore } from 'jotai';
import { isLeftClick, isRightClick } from '@/shared/utils';
import { useBoardContext } from '../../board-context';
import { isMultiSelectionModifer } from '../../board-shortcuts';
import { CONTAINER_LABEL_NAME } from '../../constants';
import { boardStore } from '../../store/board';
import { nodesStore } from '../../store/nodes';
import { stageStore } from '../../store/stage';
import { isContainerNode } from '../../utils/nodes';
import type Konva from 'konva';

export function useNodeClick() {
	const store = useStore();
	const selectNodes = useSetAtom(nodesStore.selectNodes);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);
	const setBoardContextMenuContentType = useSetAtom(boardStore.boardContextMenuContetTypeAtom);
	const startRenaming = useSetAtom(nodesStore.startRenamingNode);

	const { transformerRef } = useBoardContext();

	const handlePointerDown = React.useCallback(
		(event: Konva.KonvaEventObject<PointerEvent>) => {
			if (!isLeftClick(event.evt) || isMultiSelectionModifer(event.evt)) {
				return;
			}

			const nodeRef = event.currentTarget;
			const nodeId = nodeRef.id();

			if (!nodeRef || !nodeId) {
				return;
			}

			const isBackgroundDisalbed = isContainerNode(nodeRef) && store.get(nodesStore.isContainsKids(nodeId)) && !event.target.hasName(CONTAINER_LABEL_NAME);

			if (isBackgroundDisalbed) {
				clearSelectedNodes();
			} else {
				event.cancelBubble = true;

				selectNodes(new Set([nodeId]), 'replace');

				transformerRef.current?.nodes([nodeRef]);
				transformerRef.current?._createDragElement(event);
			}
		},
		[selectNodes, clearSelectedNodes, store]
	);

	const handleClick = React.useCallback(
		(event: Konva.KonvaEventObject<PointerEvent>) => {
			if (!isLeftClick(event.evt) || !isMultiSelectionModifer(event.evt)) {
				return;
			}

			event.cancelBubble = true;

			const nodeRef = event.currentTarget;
			const nodeId = nodeRef.id();

			if (!nodeRef || !nodeId) {
				return;
			}

			const isBackgroundDisabled =
				isContainerNode(nodeRef) &&
				store.get(nodesStore.isContainsKids(nodeId)) &&
				!event.target.hasName(CONTAINER_LABEL_NAME);

			if (!isBackgroundDisabled) {
				selectNodes(new Set([nodeId]), 'toggle');
			}
		},
		[selectNodes]
	);

	const handleDblClick = React.useCallback(
		(event: Konva.KonvaEventObject<PointerEvent>) => {
			if (!isLeftClick(event.evt) || isMultiSelectionModifer(event.evt)) {
				return;
			}

			const nodeRef = event.currentTarget;
			const nodeId = nodeRef.id();
			const isContainer = isContainerNode(nodeRef);

			if (nodeId && isContainer) {
				const isContainerLabel = event.target.hasName(CONTAINER_LABEL_NAME);

				if (isContainerLabel) {
					event.cancelBubble = true;

					startRenaming(nodeId);
				} else {
					selectNodes(new Set([nodeId]), 'replace');
				}
			}
		},
		[selectNodes, startRenaming]
	);

	const handlePointerUp = React.useCallback(
		(event: Konva.KonvaEventObject<PointerEvent>) => {
			if (!isRightClick(event.evt) || store.get(stageStore.isStageWasDraggedAtom)) {
				return;
			}

			event.cancelBubble = true;

			const nodeRef = event.currentTarget;
			const nodeId = nodeRef.id();

			if (nodeId) {
				const isContainer =
					isContainerNode(nodeRef) && store.get(nodesStore.isContainsKids(nodeId));
				const isContainerLabel = isContainer && event.target.hasName(CONTAINER_LABEL_NAME);

				if (isContainer && !isContainerLabel) {
					setBoardContextMenuContentType('board');
				} else {
					setBoardContextMenuContentType('nodes');
					selectNodes(new Set([nodeId]), 'replace');
				}
			}
		},
		[selectNodes, setBoardContextMenuContentType, store]
	);

	return { handleClick, handleDblClick, handlePointerDown, handlePointerUp };
}
