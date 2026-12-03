import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { transformerDimensionsAtom, transformerRectAtom } from './state';
import type { Dimensions, Rect } from '../../types';
import { atomFamily } from 'jotai-family';
import { nodesStore } from '../nodes';

export const setTransformerRect = atom(null, (_, set, rect: Rect | null) => {
	set(transformerRectAtom, prev => {
		if (isEqual(prev, rect)) {
			return prev;
		}

		return rect;
	});
});

export const setTransformerDimensions = atom(null, (_, set, dimensions: Dimensions | null) => {
	set(transformerDimensionsAtom, prev => {
		if (isEqual(prev, dimensions)) {
			return prev;
		}

		return dimensions;
	});
});

export const forceNodeRerenderOnTransformResizing = atomFamily((nodeId: string) =>
	atom(get => {
		const isNodeSelected = get(nodesStore.isNodeSelected(nodeId));
		const transformerDimensions = get(transformerDimensionsAtom);

		if (!isNodeSelected) {
			return null;
		}

		return transformerDimensions;
	})
);
