import { atom } from 'jotai';
import { dropParent } from '../../modules/hierarchy';
import { nodesStore } from '../nodes';
import { dropTargetIdAtom } from './state';
import type { Point } from '../../types';

export const beginDrag = atom(null, (get, set, ids: readonly string[]) => {
	const tree = get(nodesStore.nodeTreeAtom);
	const unclipped = new Set<string>();

	ids.forEach(id => tree.ancestors(id).forEach(a => unclipped.add(a)));

	set(nodesStore.unclippedParentIdsAtom, unclipped);
	set(dropTargetIdAtom, null);
});

/** Вызывать на каждый dragmove: атом меняется (и вызывает ререндер) только при смене цели. */
export const updateDropTarget = atom(
	null,
	(get, set, ids: readonly string[], pointerWorld: Point) => {
		if (!ids.length) return;
		const tree = get(nodesStore.nodeTreeAtom);
		let drop = dropParent(tree, pointerWorld, ids);
		const home = tree.parent(ids[0]);

		if (home !== null && (drop === null || tree.isAncestor(drop, home))) {
			const b = tree.worldBox(home);
			if (
				b &&
				pointerWorld.x >= b.x0 &&
				pointerWorld.x <= b.x1 &&
				pointerWorld.y >= b.y0 &&
				pointerWorld.y <= b.y1
			)
				drop = home;
		}
		const target = drop !== home ? drop : null;

		if (get(dropTargetIdAtom) !== target) set(dropTargetIdAtom, target);
	}
);

export const endDrag = atom(null, (get, set) => {
	if (get(dropTargetIdAtom) !== null) set(dropTargetIdAtom, null);
	if (get(nodesStore.unclippedParentIdsAtom).size)
		set(nodesStore.unclippedParentIdsAtom, new Set());
});
