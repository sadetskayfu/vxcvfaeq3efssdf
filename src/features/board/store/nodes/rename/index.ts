import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { updateNodes } from '../actions';
import { nodesByIdAtom } from '../state';

export const nodeIdWhileRenamingAtom = atom<string | null>(null);

export const isNodeRenaming = atomFamily((nodeId: string) =>
	atom(get => get(nodeIdWhileRenamingAtom) === nodeId)
);

export const startRenamingNode = atom(null, (_, set, nodeId: string) => {
	set(nodeIdWhileRenamingAtom, nodeId);
});

export const finishRenamingNode = atom(
	null,
	(get, set, { nodeId, name }: { nodeId: string; name: string }) => {
		set(nodeIdWhileRenamingAtom, null);

		const nodsById = get(nodesByIdAtom);
		const node = nodsById.get(nodeId);

		if (!node) {
			return;
		}

		set(updateNodes, {
			nodes: prev =>
				prev.map(prevNode => (prevNode.id === nodeId ? { ...prevNode, name } : prevNode)),
			historyDelay: 0,
		});
	}
);

export const cancelRenamingNode = atom(null, (_, set) => {
	set(nodeIdWhileRenamingAtom, null);
});
