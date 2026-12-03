import { useAtomValue, useSetAtom } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardContext } from '../../board-context';
import { nodesStore } from '../../store/nodes';
import { panStore } from '../../store/pan';
import { isKonvaGroup } from '../../utils/konva-nodes';
import type { NodeType } from '../../model/nodes';
import type Konva from 'konva';

export function useTransformerClick() {
	const isStageWasStageDragged = useAtomValue(panStore.isStageWasDraggedAtom);
	const selectedNodeIds = useAtomValue(nodesStore.selectedNodeIdsAtom);
	const setNodeIdWhileEditing = useSetAtom(nodesStore.nodeIdWhileEditingAtom);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);
	const selectNodes = useSetAtom(nodesStore.selectNodes);

	const { stageRef, nodeRefs } = useBoardContext();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0) {
			event.evt.preventDefault();
		}
	});

	const handlePointerUp = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button === 2 && !isStageWasStageDragged) {
			// open context menu
		}
	});

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<MouseEvent>) => {
		if (event.evt.button !== 0 || !stageRef.current) {
			return;
		}

		const stage = stageRef.current;
		const position = stage.getPointerPosition();

		if (!position) {
			return;
		}

		const allIntersections = stage.getAllIntersections(position);

		let nodeId: string | undefined;
		let nodeType: NodeType | undefined;

		allIntersections.forEach(shape => {
			const parent = shape.getParent();

			nodeRefs.current.forEach(node => {
				if (isKonvaGroup(parent) ? node === parent : node === shape) {
					nodeId = node.id();
					nodeType = node.name() as NodeType;
					return;
				}
			});
		});

		if (!nodeId) {
			return;
		}

		if (
			selectedNodeIds.size === 1 &&
			selectedNodeIds.has(nodeId) &&
			!event.evt.ctrlKey &&
			!event.evt.shiftKey
		) {
			if (nodeType === 'text' || nodeType === 'figure') {
				setNodeIdWhileEditing(nodeId);
			}
			if (nodeType === 'frame') {
				clearSelectedNodes();
			}
		} else {
			selectNodes(
				new Set([nodeId]),
				event.evt.ctrlKey || event.evt.shiftKey ? 'toggle' : 'replace'
			);
		}
	});

	return { handlePointerDown, handlePointerUp, handleClick };
}
