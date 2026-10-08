import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { nodeCreationStore } from '../../modules/node-creation';
import { nodeSelectionStore } from '../../modules/node-selection';
import { nodesStore } from '../../modules/nodes';
import { boardSettingsAtom, openedPopoverAtom } from './state';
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
	const isNodeCreation = get(nodeCreationStore.isNodeCreation);

	return isNodeDragging || isNodeTransformating || isSelection || isNodeCreation;
});

export const isVisibleMap = atom(get => {
	const { showMap } = get(boardSettingsAtom);

	return showMap;
});
