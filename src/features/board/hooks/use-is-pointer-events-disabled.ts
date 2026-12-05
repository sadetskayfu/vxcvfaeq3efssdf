import { useAtomValue } from 'jotai';
import { dragStore } from '../store/drag';
import { nodeCreationStore } from '../store/node-creation';
import { selectionStore } from '../store/selection';
import { stageStore } from '../store/stage';
import { transformerStore } from '../store/transformer';

export function useIsPointerEventsDisabled() {
	const isNodesDragging = useAtomValue(dragStore.isNodesDraggingAtom);
	const isNodesTransforming = useAtomValue(transformerStore.isNodesTransformingAtom);
	const isSelecting = useAtomValue(selectionStore.isSelectingAtom);
	const isNodeCreatingFromRect = useAtomValue(nodeCreationStore.isNodeCreatingFromRect);
	const isStageDragging = useAtomValue(stageStore.isStageDraggingAtom);

	return (
		isNodesDragging ||
		isNodesTransforming ||
		isNodeCreatingFromRect ||
		isSelecting ||
		isStageDragging
	);
}
