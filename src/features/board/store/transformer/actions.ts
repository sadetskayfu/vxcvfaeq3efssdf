import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { isEqual } from 'lodash';
import { dropParent } from '../../modules/tree';
import { nodesStore } from '../nodes';
import { dropTargetIdAtom, transformerDimensionsAtom, transformerRectAtom } from './state';
import type { Dimensions, Point, Rect } from '../../types';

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

export const updateDropTarget = atom(
	null,
	(get, set, draggedNodeIds: readonly string[], pointerWorldPosition: Point) => {
		if (draggedNodeIds.length === 0) {
			return;
		}

		const tree = get(nodesStore.nodeTreeAtom);
		const homeParentId = tree.parent(draggedNodeIds[0]);
		let dropParentId = dropParent(tree, pointerWorldPosition, draggedNodeIds);

		if (
			homeParentId !== null &&
			(dropParentId === null || tree.isAncestor(dropParentId, homeParentId))
		) {
			const homeWorldBox = tree.worldBox(homeParentId);

			if (
				homeWorldBox &&
				pointerWorldPosition.x >= homeWorldBox.minX &&
				pointerWorldPosition.x <= homeWorldBox.maxX &&
				pointerWorldPosition.y >= homeWorldBox.minY &&
				pointerWorldPosition.y <= homeWorldBox.maxY
			) {
				dropParentId = homeParentId;
			}
		}

		const highlightedContainerId = dropParentId !== homeParentId ? dropParentId : null;

		if (get(dropTargetIdAtom) !== highlightedContainerId) {
			set(dropTargetIdAtom, highlightedContainerId);
		}
	}
);
