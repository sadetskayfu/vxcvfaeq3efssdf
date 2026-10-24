import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { nodeCreationStore } from '../../modules/node-creation';
import { nodeSelectionStore } from '../../modules/node-selection';
import { nodesStore } from '../../modules/nodes';
import { boardSettingsAtom, openedPopoverAtom } from './state';
import type { PopoverType } from '../types';
import { panStore } from '../../modules/pan';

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
	const isNodeCreationFromRect = get(nodeCreationStore.isNodeCreationFromRect);
	const isStageDragging = get(panStore.isStageDraggingAtom)

	return isNodeDragging || isNodeTransformating || isSelection || isNodeCreationFromRect || isStageDragging;
});

export const isVisibleMap = atom(get => {
	const { showMap } = get(boardSettingsAtom);

	return showMap;
});
