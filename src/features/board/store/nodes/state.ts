import { atom } from 'jotai';
import { Tree } from '../../modules/tree';
import { nodeTreeOptions } from '../../utils/nodes';
import type { MyNode, NodeType } from '../../model/nodes';

export const nodesAtom = atom<MyNode[]>([]);
export const nodeTreeAtom = atom(get => new Tree<MyNode>(get(nodesAtom), nodeTreeOptions));
export const selectedNodeIdsAtom = atom(new Set<string>());
export const editableNodeAtom = atom<{ id: string; nodeType: NodeType } | null>(null);

export const nodesByIdAtom = atom(get => {
	const nodesById = new Map<string, MyNode>();

	get(nodesAtom).forEach(node => {
		nodesById.set(node.id, node);
	});

	return nodesById;
});

export const rootNodesAtom = atom(get => {
	const nodes = get(nodesAtom);
	const nodesById = get(nodesByIdAtom);

	const result: { id: string; type: NodeType }[] = [];

	nodes.forEach(node => {
		if (node.parentId === null || !nodesById.has(node.parentId)) {
			result.push({ id: node.id, type: node.type });
		}
	});

	return result;
});

export const nodesByParentAtom = atom(get => {
	const nodes = get(nodesAtom);
	const nodesById = get(nodesByIdAtom);

	const result = new Map<string | null, { id: string; type: NodeType }[]>();

	nodes.forEach(node => {
		const parentId = node.parentId !== null && nodesById.has(node.parentId) ? node.parentId : null;

		const list = result.get(parentId);

		if (list) {
			list.push({ id: node.id, type: node.type });
		} else {
			result.set(parentId, [{ id: node.id, type: node.type }]);
		}
	});

	return result;
});

export const nodesByTypeAtom = atom(get => {
	const nodes = get(nodesAtom);
	const result = new Map<NodeType, string[]>();

	nodes.forEach(node => {
		const list = result.get(node.type);

		if (list) {
			list.push(node.id);
		} else {
			result.set(node.type, [node.id]);
		}
	});

	return result;
});
