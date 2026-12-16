import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import {
	nodeIdWhileEditingAtom,
	nodesByIdAtom,
	nodesByParentAtom,
	nodesByTypeAtom,
	nodeTreeAtom,
	selectedNodeIdsAtom,
} from './state';
import type {
	MyNode,
	NodeType,
} from '../../model/nodes';

export const getNodeById = atomFamily((id: string | null) =>
	atom(get => {
		if (!id) {
			return null;
		}

		const nodesById = get(nodesByIdAtom);

		return nodesById.get(id);
	})
);

export const getSelectedNodes = atom(get => {
	const selectedIds = get(selectedNodeIdsAtom);
	const nodesById = get(nodesByIdAtom);

	const selectedNodes: MyNode[] = [];

	selectedIds.forEach(id => {
		const node = nodesById.get(id);

		if (node) {
			selectedNodes.push(node);
		}
	});

	return selectedNodes;
});

export const getNodesByParentId = atomFamily((parentId: string) =>
	atom(get => {
		return get(nodesByParentAtom).get(parentId) ?? [];
	})
);

export const getSelectedNodesByType = atomFamily((type: NodeType) =>
	atom(get => {
		const nodeIds = get(nodesByTypeAtom).get(type);
		const selectedNodeIds = get(selectedNodeIdsAtom);

		const result: string[] = [];

		nodeIds?.forEach(id => {
			if (selectedNodeIds.has(id)) {
				result.push(id);
			}
		});

		return result;
	})
);

export const hasSelectedNodeByType = atomFamily((type: NodeType) =>
	atom(get => {
		return get(getSelectedNodesByType(type)).length > 0;
	})
);

export const hasMixedSelectedNodeTypes = atom(get => {
	const selectedIds = get(selectedNodeIdsAtom);

	if (selectedIds.size < 2) {
		return false;
	}

	const nodesById = get(nodesByIdAtom);
	const [firstSelectedId] = selectedIds;

	const firstType = nodesById.get(firstSelectedId)?.type;

	return [...selectedIds].some(id => {
		const node = nodesById.get(id);

		return node && node.type !== firstType;
	});
});

export const isNodeEditing = atomFamily((nodeId: string) =>
	atom(get => {
		return get(nodeIdWhileEditingAtom) === nodeId;
	})
);

export const isNodeSelected = atomFamily((nodeId: string) =>
	atom(get => {
		return get(selectedNodeIdsAtom).has(nodeId);
	})
);

export const isSelectedByParent = atomFamily((nodeId: string) =>
	atom(get => {
		const ancestorIds = get(nodeTreeAtom).ancestors(nodeId);
		const selectedIds = get(selectedNodeIdsAtom);

		for (const ancestor of ancestorIds) {
			if (selectedIds.has(ancestor)) {
				return true;
			}
		}

		return false;
	})
);

export const hasNodeWhileEditing = atom(get => {
	return Boolean(get(nodeIdWhileEditingAtom));
});


export const isContainsKids = atomFamily((id: string) =>
	atom(get => {
		return get(nodesByParentAtom).has(id);
	})
);
