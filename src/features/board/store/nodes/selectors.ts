import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import {
	type CopiedNodeStylesKey,
	type DefaultNodeStylesKey,
	type MyNode,
	type NodeStylesMap,
	type NodeType,
} from '../../model/nodes';
import { NODE_TYPE_VALUES } from '../../model/nodes/node-type';
import {
	copiedNodeStylesAtom,
	defaultNodeStylesAtom,
	nodeIdWhileEditingAtom,
	nodesByIdAtom,
	nodesByParentAtom,
	nodesByTypeAtom,
	selectedNodeIdsAtom,
} from './state';
import type { Atom } from 'jotai';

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
	const selectedNodeIds = get(selectedNodeIdsAtom);
	const nodesById = get(nodesByIdAtom);

	if (selectedNodeIds.size === 0) {
		return [];
	}

	const result: MyNode[] = [];

	selectedNodeIds.forEach(id => {
		const node = nodesById.get(id);

		if (node) {
			result.push(node);
		}
	});

	return result;
});

export const getNodesByParentId = atomFamily((parentId: string) =>
	atom(get => {
		return get(nodesByParentAtom).get(parentId) ?? [];
	})
);

export const getSelectedIdsByType = atomFamily((type: NodeType) =>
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
		return get(getSelectedIdsByType(type)).length > 0;
	})
);

export const hasMixedSelectedNodeTypes = atom(get => {
	const selectedNodes = get(getSelectedNodes);

	if (selectedNodes.length < 2) {
		return false;
	}

	const firstType = selectedNodes[0].type;

	return selectedNodes.some(node => node.type !== firstType);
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

export const hasNodeWhileEditing = atom(get => {
	return Boolean(get(nodeIdWhileEditingAtom));
});

export const getDefaultNodeStylesByKey = atomFamily((key: DefaultNodeStylesKey) =>
	atom(get => {
		return get(defaultNodeStylesAtom)[key];
	})
) as <K extends DefaultNodeStylesKey>(key: K) => Atom<NodeStylesMap[K]>;

export const hasCopiedNodeStylesByKey = atomFamily((key: CopiedNodeStylesKey) =>
	atom(get => {
		return Boolean(get(copiedNodeStylesAtom)[key]);
	})
);

export const isPasteStylesEnabled = atom(get => {
	for (const type of NODE_TYPE_VALUES) {
		const hasCopiedStyles = get(hasCopiedNodeStylesByKey(type));
		const hasSelected = get(hasSelectedNodeByType(type));

		if (hasCopiedStyles && hasSelected) {
			return true;
		}
	}

	return false;
});
