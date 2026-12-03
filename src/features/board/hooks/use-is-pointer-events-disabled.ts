import { useAtomValue } from 'jotai';
import { nodeCreationStore } from '../store/node-creation';
import { nodeSelectionStore } from '../store/node-selection';
import { nodesStore } from '../store/nodes';
import { panStore } from '../store/pan';

export function useIsPointerEventsDisabled() {
	const isNodesDragging = useAtomValue(nodesStore.isNodesDraggingAtom);
	const isNodesTransforming = useAtomValue(nodesStore.isNodesTransformingAtom);
	const isSelecting = useAtomValue(nodeSelectionStore.isSelectingAtom);
	const isNodeCreatingFromRect = useAtomValue(nodeCreationStore.isNodeCreatingFromRect);
	const isStageDragging = useAtomValue(panStore.isStageDraggingAtom);

	return (
		isNodesDragging ||
		isNodesTransforming ||
		isNodeCreatingFromRect ||
		isSelecting ||
		isStageDragging
	);
}
