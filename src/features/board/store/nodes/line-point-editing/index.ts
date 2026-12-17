import { atom } from 'jotai';
import { isLineNode } from '@/features/board/utils/nodes';
import { updateNodes } from '../actions';
import { nodesByIdAtom } from '../state';
import type { ExpandedPoint } from '@/features/board/utils/geometry/points';

type LinePointReference = { nodeId: string; index: number };

export const selectedLinePointAtom = atom<LinePointReference | null>(null);
export const draggedLinePointAtom = atom<LinePointReference | null>(null);
export const editableLinePointsAtom = atom<ExpandedPoint[] | null>(null);

export const isLinePointDragging = atom(get => get(draggedLinePointAtom) !== null)

/** Удалить выбранную вершину. Возвращает `true`, если что-то удалили */
export const deleteSelectedLinePoint = atom(null, (get, set): boolean => {
	const selectedPoint = get(selectedLinePointAtom);

	if (!selectedPoint || get(isLinePointDragging)) {
		return false;
	}

	const node = get(nodesByIdAtom).get(selectedPoint.nodeId);

	if (!node || !isLineNode(node) || node.points.length <= 2) {
		return false;
	}

	set(selectedLinePointAtom, null);
	set(updateNodes, {
		nodes: prev =>
			prev.map(node => {
				if (node.id === selectedPoint.nodeId && isLineNode(node)) {
					return {
						...node,
						points: node.points.filter((_, index) => index !== selectedPoint.index / 2),
					};
				}

				return node;
			}),
		historyDelay: 0,
	});

	return true;
});
