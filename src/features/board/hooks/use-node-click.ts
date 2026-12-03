import { useAtomValue, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { nodesStore } from '../store/nodes';
import { panStore } from '../store/pan';
import type { NodeType } from '../model/nodes';
import type Konva from 'konva';

export function useNodeClick() {
	const selectedNodeIds = useAtomValue(nodesStore.selectedNodeIdsAtom);
	const isStageWasDragged = useAtomValue(panStore.isStageWasDraggedAtom);
	const selectNodes = useSetAtom(nodesStore.selectNodes);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button === 0) {
			const nodeRef = event.currentTarget;
			const nodeId = nodeRef.id();
			const nodeType = nodeRef.name() as NodeType;

			if (
				nodeType === 'frame' &&
				selectedNodeIds.size > 0 &&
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
		if (event.evt.button === 2 && !isStageWasDragged) {
			const nodeId = event.currentTarget.id();

			if (nodeId) {
				selectNodes(new Set([nodeId]), 'replace');
				// open context menu
			}
		}
	});

	return { handleClick, handlePointerUp };
}
