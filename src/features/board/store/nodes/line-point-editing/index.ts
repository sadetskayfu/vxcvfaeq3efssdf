import { atom } from 'jotai';
import { isLineNode } from '@/features/board/utils/nodes';
import { updateNodes } from '../actions';
import { isNodeHidden } from '../hidden';
import { isNodeLocked } from '../lock';
import { nodesByIdAtom, selectedNodeIdsAtom } from '../state';
import type { ExpandedPoint } from '@/features/board/utils/geometry/points';

type LinePointReference = { nodeId: string; index: number };

export const selectedLinePointAtom = atom<LinePointReference | null>(null);
export const draggedLinePointAtom = atom<LinePointReference | null>(null);
export const editableLinePointsAtom = atom<ExpandedPoint[] | null>(null);

export const isLinePointDragging = atom(get => get(draggedLinePointAtom) !== null)

/**
 * Линия, у которой показываем точки вместо рамки трансформера: выбрана ровно одна линия, и она не заблокирована.
 * Если выбрано что-то ещё, работает обычный трансформер.
 */
export const editableLineIdAtom = atom(get => {
	const selectedNodeIds = get(selectedNodeIdsAtom);

	if (selectedNodeIds.size !== 1) {
		return null;
	}

	const [nodeId] = [...selectedNodeIds];
	const node = get(nodesByIdAtom).get(nodeId);

	if (node?.type !== 'line' || get(isNodeLocked(nodeId)) || get(isNodeHidden(nodeId))) {
		return null;
	}

	return nodeId;
});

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
