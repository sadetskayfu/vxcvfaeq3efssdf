import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { nodeSelectionStore } from '../node-selection';
import { nodeIdInEditAtom } from './state';
import { type BackgroundKeys, type BorderKeys } from './types';

export const isNodeInEditMode = atomFamily((nodeId: string) =>
	atom(get => {
		const nodeIdInEdit = get(nodeIdInEditAtom);
		return nodeIdInEdit === nodeId;
	})
);

export const activeBorder = atom(get => {
	const selectedNodes = get(nodeSelectionStore.selectedNodes);
	
	if (selectedNodes.length > 0) {
		return selectedNodes[0].customization.border
	}

	return null
})

export const activeBackground = atomFamily((key: BackgroundKeys) => atom(get => {
	const selectedNodes = get(nodeSelectionStore.selectedNodes);

		if (selectedNodes.length > 0) {
		const background = selectedNodes[0].customization.background
		
		return background[key]
	}

	return null
})) 

