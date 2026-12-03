import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import {
	copiedNodeStylesAtom,
	defaultNodeStylesAtom,
	nodeIdWhileEditingAtom,
	nodesByIdAtom,
	nodesByParentAtom,
	selectedNodeIdsAtom,
} from './state';
import type { CopiedNodeStylesKey, DefaultNodeStylesKey, MyNode, NodeStylesMap } from '../../model/nodes';
import type { Atom } from 'jotai';

export const getNodeById = atomFamily((id: string | null) =>
	atom(get => {
		if (!id) {
			return null;
		}

		const nodesById = get(nodesByIdAtom);

		return nodesById.get(id)
	})
);

export const getSelectedNodes = atom(get => {
	const selectedNodeIds = get(selectedNodeIdsAtom);
	const nodesById = get(nodesByIdAtom)

	if (selectedNodeIds.size === 0) {
		return [];
	}

	const result: MyNode[] = []

	selectedNodeIds.forEach((id) => {
		const node = nodesById.get(id)

		if (node) {
			result.push(node)
		}
	})

	return result
});

export const getNodesByParentId = atomFamily((parentId: string) => atom(get => {
	return get(nodesByParentAtom).get(parentId) ?? []
}))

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

export const hasCopiedNodeStyles = atom(get => {
	const copiedStyles = get(copiedNodeStylesAtom);

	return Object.values(copiedStyles).some(styles => styles !== null);
});
 

