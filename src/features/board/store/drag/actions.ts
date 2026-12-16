import { atom } from 'jotai';
import { dropParent } from '../../modules/tree';
import { nodesStore } from '../nodes';
import { dropTargetIdAtom } from './state';
import type { Point } from '../../types';

export const beginDrag = atom(null, (get, set, draggedNodeIds: readonly string[]) => {
	const tree = get(nodesStore.nodeTreeAtom);
	const unclippedParentIds = new Set<string>();

	draggedNodeIds.forEach(draggedNodeId => {
		tree.ancestors(draggedNodeId).forEach(ancestorId => unclippedParentIds.add(ancestorId));
	});

	set(dropTargetIdAtom, null);
});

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

export const endDrag = atom(null, (get, set) => {
	if (get(dropTargetIdAtom) !== null) {
		set(dropTargetIdAtom, null);
	}
});
