import { atom } from 'jotai';
import { applyPatches, HierarchyError, reparent } from '../../modules/tree';
import { translateNode } from '../../utils/nodes';
import { boardStore } from '../board';
import { nodesStore } from '../nodes';
import { updateNodes } from '../nodes/actions';
import { collapsedLayerRowIdsAtom, draggedLayerRowIdsAtom, dropTargetAtom } from './state';

export const clearDraggedLayerRowIds = atom(null, (_, set) => {
	set(draggedLayerRowIdsAtom, prev => (prev.size > 0 ? new Set() : prev));
});

export const toggleLayerRowCollapsed = atom(null, (get, set, id: string) => {
	const collapsedIds = new Set(get(collapsedLayerRowIdsAtom));

	if (collapsedIds.has(id)) {
		collapsedIds.delete(id);
	} else {
		collapsedIds.add(id);
	}
	set(collapsedLayerRowIdsAtom, collapsedIds);
});

export const moveNodesInLayers = atom(null, (get, set) => {
	const draggedIds = get(draggedLayerRowIdsAtom);
	const dropTarget = get(dropTargetAtom);
	const { snapToPixel } = get(boardStore.boardSettingsAtom);

	if (draggedIds.size === 0 || dropTarget === null) {
		return;
	}

	const tree = get(nodesStore.nodeTreeAtom);
	const movingRootIds = tree.roots([...draggedIds]).filter(nodeId => tree.has(nodeId));

	if (movingRootIds.length === 0 || movingRootIds.includes(dropTarget.id)) {
		return;
	}

	const newParentId = dropTarget.position === 'inside' ? dropTarget.id : tree.parent(dropTarget.id);

	try {
		const patches = reparent(tree, movingRootIds, newParentId);
		const reparentedNodes =
			patches.length > 0
				? applyPatches(tree.nodes, patches, translateNode, snapToPixel)
				: [...tree.nodes];

		if (dropTarget.position === 'inside') {
			// узлы, перенесённые патчами, уже оказались в конце массива, то есть наверху контейнера
			const movingIdSet = new Set(movingRootIds);
			const remainingNodes = reparentedNodes.filter(node => !movingIdSet.has(node.id));
			const movedNodes = reparentedNodes.filter(node => movingIdSet.has(node.id));

			set(updateNodes, { nodes: [...remainingNodes, ...movedNodes], historyDelay: 0 });

			return;
		}

		const movingIdSet = new Set(movingRootIds);
		const movedNodes = reparentedNodes.filter(node => movingIdSet.has(node.id));
		const remainingNodes = reparentedNodes.filter(node => !movingIdSet.has(node.id));
		const targetIndex = remainingNodes.findIndex(node => node.id === dropTarget.id);

		// Порядок в массиве — порядок отрисовки: «выше» в панели означает «позже» в массиве.
		const insertIndex = dropTarget.position === 'above' ? targetIndex + 1 : targetIndex;

		remainingNodes.splice(insertIndex, 0, ...movedNodes);

		set(updateNodes, { nodes: remainingNodes, historyDelay: 0 });
	} catch (error) {
		if (!(error instanceof HierarchyError)) {
			throw error;
		}
	}
});
