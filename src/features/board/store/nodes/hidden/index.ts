import { atom } from 'jotai';
import { nodesAtom, nodeTreeAtom, selectedNodeIdsAtom } from '../state';
import { updateNodes } from '../actions';
import { atomFamily } from 'jotai-family';

export const isNodeHidden = atomFamily((nodeId: string) =>
	atom(get => get(nodeTreeAtom).isHidden(nodeId))
);

export const setNodesHidden = atom(
	null,
	(get, set, { nodeIds, hidden }: { nodeIds: ReadonlySet<string>; hidden: boolean }) => {
		const nodes = get(nodesAtom);

		let hasChanged = false;

		const updatedNodes = nodes.map(node => {
			if (nodeIds.has(node.id) && node.hidden !== hidden) {
				hasChanged = true;

				return { ...node, hidden };
			}

			return node;
		});

		if (hasChanged) {
			set(updateNodes, { nodes: updatedNodes, historyDelay: 0 });
		}
	}
);

export const toggleSelectedNodesHidden = atom(null, (get, set) => {
	const selectedNodeIds = get(selectedNodeIdsAtom);
	const tree = get(nodeTreeAtom);

	if (selectedNodeIds.size === 0) {
		return;
	}

	const isAllHidden = [...selectedNodeIds].every(nodeId => tree.node(nodeId)?.hidden === true);

	set(setNodesHidden, { nodeIds: selectedNodeIds, hidden: !isAllHidden });
});
