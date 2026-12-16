import { atom } from 'jotai';
import { updateNodes } from '../actions';
import { nodesAtom, nodeTreeAtom, selectedNodeIdsAtom } from '../state';
import { atomFamily } from 'jotai-family';

export const isNodeLocked = atomFamily((nodeId: string) =>
	atom(get => get(nodeTreeAtom).isLocked(nodeId))
);

export const setNodesLocked = atom(
	null,
	(get, set, { nodeIds, locked }: { nodeIds: ReadonlySet<string>; locked: boolean }) => {
		const nodes = get(nodesAtom);

		let hasChanged = false;

		const updatedNodes = nodes.map(node => {
			if (nodeIds.has(node.id) && node.locked !== locked) {
				hasChanged = true;

				return { ...node, locked };
			}

			return node;
		});

		if (hasChanged) {
			set(updateNodes, { nodes: updatedNodes, historyDelay: 0 });
		}
	}
);

export const toggleSelectedNodesLocked = atom(null, (get, set) => {
	const selectedNodeIds = get(selectedNodeIdsAtom);
	const tree = get(nodeTreeAtom);

	if (selectedNodeIds.size === 0) {
		return;
	}

	const isAllLocked = [...selectedNodeIds].every(nodeId => tree.node(nodeId)?.locked === true);

	set(setNodesLocked, { nodeIds: selectedNodeIds, locked: !isAllLocked });
});
