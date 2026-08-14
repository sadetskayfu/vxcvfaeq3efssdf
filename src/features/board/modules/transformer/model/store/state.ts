import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { nodeSelectionStore } from '../../../node-selection';
import { nodesStore } from '../../../nodes';
import type { Rect } from '@/features/board/types';

export const isTransformerAtom = atom<boolean>(false);
export const transformerRectAtom = atom<Rect | null>(null);
export const transformerNodesSizeAtom = atom<{ width: number; height: number } | null>(null);
export const transformerRotationAtom = atom<number | null>(null);

export const setTransformerNodeSize = atom(
	null,
	(_, set, size: { width: number; height: number } | null) => {
		set(transformerNodesSizeAtom, prev => {
			if (!size || !prev) {
				return size;
			}

			if (prev.width !== size.width || prev.height !== size.height) {
				return size;
			}

			return prev;
		});
	}
);

export const setTransformerRect = atom(null, (_, set, rect: Rect | null) => {
	set(transformerRectAtom, prev => {
		if (!rect || !prev) {
			return rect;
		}

		if (
			prev.x !== rect.x ||
			prev.y !== rect.y ||
			prev.width !== rect.width ||
			prev.height !== rect.height
		) {
			return rect;
		}

		return prev;
	});
});

export const forceUpdateOnTransform = atomFamily((nodeId: string) =>
	atom(get => {
		const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);
		const isNodesTransformating = get(nodesStore.isNodesTransformatingAtom);

		if (isNodesTransformating && selectedNodeIds.has(nodeId)) {
			return get(transformerRectAtom);
		}

		return undefined;
	})
);
