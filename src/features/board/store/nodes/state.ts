import { atom } from 'jotai';
import type { CopiedNodeStyles, DefaultNodeStyles, MyNode, NodeType } from '../../model/nodes';
import type { Position } from '@/features/board/types';
import { Tree } from '../../modules/hierarchy';
import { nodeTreeOptions } from '../../utils/nodes/node-tree-options';

export const DEFAULT_NODE_STYLES: DefaultNodeStyles = {
	figure: {
		fillColor: null,
		strokeColor: 1,
		strokeStyle: 'solid',
		strokeWidth: 1,
		opacity: 1,
		cornerRadius: [0, 0, 0, 0],
		fontFamily: 'Turret Road',
		fontSize: 16,
		fontColor: 1,
		lineHeight: 1.2,
		textAlignX: 'center',
		textAlignY: 'middle',
		paddingX: 0,
		paddingY: 0,
	},
	text: {
		opacity: 1,
		fontColor: 1,
		fontFamily: 'Turret Road',
		fontSize: 16,
		textAlignX: 'center',
		lineHeight: 1.2,
	},
	line: {
		opacity: 1,
		strokeColor: 1,
		strokeStyle: 'solid',
		strokeWidth: 1,
		rounded: true,
		startHead: 'void',
		endHead: 'void',
	},
	frame: {
		fillColor: null,
	},
	section: {
		fillColor: null,
		strokeStyle: 'solid',
		strokeWidth: 1,
		strokeColor: 1,
		opacity: 1,
		cornerRadius: [0, 0, 0, 0]
	}
} as const;

export const DEFAULT_COPIED_NODE_STYLES: CopiedNodeStyles = {
	figure: null,
	drawnLine: null,
	frame: null,
	section: null,
	image: null,
	line: null,
	text: null,
};

export const nodesAtom = atom<MyNode[]>([]);
export const nodeTreeAtom = atom(get => new Tree<MyNode>(get(nodesAtom), nodeTreeOptions));

export const nodesByIdAtom = atom(get => {
	const nodesById = new Map<string, MyNode>();

	get(nodesAtom).forEach(node => {
		nodesById.set(node.id, node);
	});

	return nodesById;
});

export const rootNodesAtom = atom(get => {
	const nodes = get(nodesAtom)
	const nodesById = get(nodesByIdAtom)

	const result: { id: string, type: NodeType }[] = []

	nodes.forEach(node => {
		if (node.parentId === null || !nodesById.has(node.parentId)) {
			result.push({ id: node.id, type: node.type })
		}
	})

	return result
})

export const nodesByParentAtom = atom(get => {
	const nodes = get(nodesAtom)
	const nodesById = get(nodesByIdAtom);

	const result = new Map<string | null, { id: string, type: NodeType }[]>();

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
	const nodes = get(nodesAtom)
	const result = new Map<NodeType, string[]>();

	nodes.forEach(node => {
		const list = result.get(node.type)

		if (list) {
			list.push(node.id);
		} else {
			result.set(node.type, [node.id]);
		}
	});

	return result
});

export const copiedNodesAtom = atom<MyNode[]>([]);

export const copiedNodesCenterAtom = atom<Position | null>(null);

export const selectedNodeIdsAtom = atom(new Set<string>());
export const nodeIdWhileEditingAtom = atom<string | null>(null);
export const unclippedParentIdsAtom = atom(new Set<string>());

export const defaultNodeStylesAtom = atom<DefaultNodeStyles>(DEFAULT_NODE_STYLES);
export const copiedNodeStylesAtom = atom<CopiedNodeStyles>(DEFAULT_COPIED_NODE_STYLES);
