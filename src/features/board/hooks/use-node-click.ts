import { useSetAtom, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { boardStore } from '../store/board';
import { nodesStore } from '../store/nodes';
import { stageStore } from '../store/stage';
import type { NodeType } from '../model/nodes';
import type Konva from 'konva';

export function useNodeClick() {
	const store = useStore();
	const selectNodes = useSetAtom(nodesStore.selectNodes);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);
	const setBoardContextMenuContentType = useSetAtom(boardStore.boardContextMenuContetTypeAtom);

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button === 0) {
			const nodeRef = event.currentTarget;
			const nodeId = nodeRef.id();
			const nodeType = nodeRef.name() as NodeType;

			event.cancelBubble = true;

			const isParent = nodeType === 'figure' || nodeType === 'section';

			if (
				isParent &&
				store.get(nodesStore.selectedNodeIdsAtom).size > 0 &&
				!event.evt.ctrlKey &&
				!event.evt.shiftKey
			) {
				clearSelectedNodes();
				return;
			}

			if (nodeId) {
				selectNodes(
					new Set([nodeId]),
					event.evt.ctrlKey || event.evt.shiftKey ? 'toggle' : 'replace'
				);
			}
		}
	});

	const handlePointerUp = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button === 2 && !store.get(stageStore.isStageWasDraggedAtom)) {
			event.cancelBubble = true;

			const nodeId = event.currentTarget.id();

			if (nodeId) {
				selectNodes(new Set([nodeId]), 'replace');
				setBoardContextMenuContentType('nodes');
			}
		}
	});

	return { handleClick, handlePointerUp };
}
