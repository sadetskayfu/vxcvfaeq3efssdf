import { atom } from 'jotai';
import { nodeTreeAtom } from '../nodes/state';
import { atomFamily } from 'jotai-family';

export type LayerRow = {
	id: string;
	depth: number;
	collapsed: boolean;
};

export type DropPosition = 'above' | 'below' | 'inside';

export type DropTarget = {
	id: string
	position: DropPosition
}

export const collapsedLayerRowIdsAtom = atom(new Set<string>());
export const draggedLayerRowIdsAtom = atom(new Set<string>());
export const isLayerRowsDraggingAtom = atom<boolean>(false);
export const dropTargetAtom = atom<DropTarget | null>(null)
/** Позиция курсора (клиентские координаты) во время перетаскивания строк; null — не тащим. */
export const layerRowsDragPointerAtom = atom<{ x: number; y: number } | null>(null);

/** Верхние из перетаскиваемых узлов: без потомков, которые тащатся вместе с родителем. */
export const draggedRootLayerIdsAtom = atom(get => {
	const tree = get(nodeTreeAtom);

	return tree.roots([...get(draggedLayerRowIdsAtom)]).filter(id => tree.has(id));
});

export const isLayerRowDragging = atomFamily((id: string) => atom((get) => {
	return get(isLayerRowsDraggingAtom) && get(draggedLayerRowIdsAtom).has(id)
}))

export const layerRowsAtom = atom(get => {
	const tree = get(nodeTreeAtom);
	const collapsedIds = get(collapsedLayerRowIdsAtom);
	const rows: LayerRow[] = [];

	const appendRows = (ids: readonly string[], depth: number) => {
		for (let index = ids.length - 1; index >= 0; index--) {
			const id = ids[index];
			const isContainer = tree.isContainer(id);
			const isCollapsed = isContainer && collapsedIds.has(id);

			rows.push({ id, depth, collapsed: isCollapsed });

			if (isContainer && !isCollapsed) {
				appendRows(tree.children(id), depth + 1);
			}
		}
	};

	appendRows(tree.children(null), 0);

	return rows;
});
