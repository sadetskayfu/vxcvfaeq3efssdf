import { atom } from 'jotai';
import { v4 } from 'uuid';
import { getBoxCenter, getNodesBounds, translateNode } from '@/features/board/utils/nodes';
import { boardStore } from '../../board';
import { selectNodes, updateNodes } from '../actions';
import { nodesAtom, nodeTreeAtom, selectedNodeIdsAtom } from '../state';
import type { MyNode } from '@/features/board/model/nodes';
import type { Position } from '@/features/board/types';
import type Konva from 'konva';

export const copiedNodesAtom = atom<MyNode[]>([]);
export const copiedNodesCenterAtom = atom<Position | null>(null);

export const copyNodes = atom(
	null,
	(
		get,
		set,
		{ nodeIds, nodeRefs }: { nodeIds: Set<string>; nodeRefs: Map<string, Konva.Node> }
	) => {
		if (nodeIds.size === 0) {
			return;
		}

		const tree = get(nodeTreeAtom);

		const withDescendants = new Set([...nodeIds]);

		nodeIds.forEach(id => {
			const descendants = tree.descendants(id);

			descendants.forEach(id => {
				withDescendants.add(id);
			});
		});

		const copiedNodes = tree.nodes.filter(node => withDescendants.has(node.id));
		const nodesBounds = getNodesBounds(copiedNodes.map((node) => node.id), nodeRefs, 'stage')
		const rectCenter = getBoxCenter(nodesBounds)

		set(copiedNodesAtom, copiedNodes);
		set(copiedNodesCenterAtom, rectCenter);
		set(boardStore.isInternalCopyLatestAtom, true);
	}
);

export const copySelectedNodes = atom(null, (get, set, nodeRefs: Map<string, Konva.Node>) => {
	const selectedNodeIds = get(selectedNodeIdsAtom);

	set(copyNodes, { nodeIds: selectedNodeIds, nodeRefs });
});

export const pasteNodes = atom(null, (get, set, positionToPaste: Position) => {
	const nodes = get(nodesAtom);
	const copiedNodes = get(copiedNodesAtom);
	const copiedNodesCenter = get(copiedNodesCenterAtom);
	const boardSettings = get(boardStore.boardSettingsAtom);

	if (copiedNodes.length === 0) {
		return;
	}

	const offset: Position = {
		x: 0,
		y: 0,
	};

	if (copiedNodesCenter) {
		offset.x = positionToPaste.x - copiedNodesCenter.x;
		offset.y = positionToPaste.y - copiedNodesCenter.y;
	}

	const selectedNodeIds = new Set<string>();

	const nodesToPaste = copiedNodes.map(node => {
		const id = v4();
		selectedNodeIds.add(id);

		return { ...translateNode(node, offset.x, offset.y, boardSettings.snapToPixel), id };
	});

	set(updateNodes, { nodes: [...nodes, ...nodesToPaste], historyDelay: 0 });
	set(selectNodes, selectedNodeIds, 'replace');
});
