import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { nodeSelectionStore } from '@/features/canvas/node-selection';
import { nodesStore } from '@/features/canvas/nodes';
import { openedPopoverAtom } from './state';
import type { PopoverType } from '../types';

export const isPopoverOpen = atomFamily((popoverType: PopoverType) =>
	atom(get => {
		const openedPopover = get(openedPopoverAtom);

		return popoverType === openedPopover;
	})
);

export const isToolbarsDisabled = atom(get => {
	const isNodeDragging = get(nodesStore.isNodesDraggingAtom);
	const isNodeTransformating = get(nodesStore.isNodesTransformatingAtom);
	const isSelection = get(nodeSelectionStore.isSelectionAtom);
	const isCreatingFromSelection = get(nodesStore.isCreatingFromSelectionAtom);

	return isNodeDragging || isNodeTransformating || isSelection || isCreatingFromSelection;
});
