import { type Point, type Tree } from './tree';

export type Patch = {
	id: string;
	/** `undefined` — родитель не меняется (только сдвиг). */
	parentId?: string | null;
	/** Сколько прибавить к позиции узла (x, y или точкам линии), чтобы он остался на месте в мире. */
	deltaX: number;
	deltaY: number;
};

export class HierarchyError extends Error {}

/** Узлы кладутся на страницу или в контейнер (frame и section работают одинаково). */
export function canContain(tree: Tree, parentId: string | null, childId: string): boolean {
	if (parentId === null) {
		return true;
	}

	return tree.isContainer(parentId) && tree.has(childId);
}

/**
 * Куда упадут `movingIds`, если отпустить мышь в мировой точке `point` (порт `drop::drag_parent`).
 * Решает указатель, а не габарит фигуры; сами перетаскиваемые узлы и их потомки пропускаются.
 * `null` — на страницу.
 */
export function dropParent(tree: Tree, point: Point, movingIds: readonly string[]): string | null {
	const excludedIds = new Set<string>();

	for (const movingId of movingIds) {
		excludedIds.add(movingId);

		for (const descendantId of tree.descendants(movingId)) {
			excludedIds.add(descendantId);
		}
	}

	return tree.containerAt(point, {
		exclude: excludedIds,
		accepts: containerId => movingIds.every(movingId => canContain(tree, containerId, movingId)),
	});
}

/**
 * Перенос `ids` под `newParentId` с сохранением мировой позиции (порт `Document::reparent`).
 * Возвращает только реальные изменения. Бросает HierarchyError при цикле.
 */
export function reparent(tree: Tree, ids: readonly string[], newParentId: string | null): Patch[] {
	const targetOrigin = tree.contentOrigin(newParentId);
	const patches: Patch[] = [];

	for (const id of tree.roots(ids)) {
		if (!tree.has(id)) {
			continue;
		}

		if (id === newParentId || (newParentId !== null && tree.isAncestor(id, newParentId))) {
			throw new HierarchyError(`цикл: ${id} нельзя поместить в ${newParentId}`);
		}

		if (!canContain(tree, newParentId, id)) {
			throw new HierarchyError('родитель не контейнер');
		}

		if (tree.parent(id) === newParentId) {
			continue;
		}

		const sourceOrigin = tree.originOf(id);

		patches.push({
			id,
			parentId: newParentId,
			deltaX: sourceOrigin.x - targetOrigin.x,
			deltaY: sourceOrigin.y - targetOrigin.y,
		});
	}

	return patches;
}

/** Применить патчи: сменить parentId, сдвинуть узел, перенесённые поднять наверх порядка отрисовки. */
export function applyPatches<NodeType extends { id: string; parentId: string | null }>(
	nodes: readonly NodeType[],
	patches: readonly Patch[],
	translateNode: (node: NodeType, deltaX: number, deltaY: number, snapToPixel: boolean) => NodeType,
	snapToPixel: boolean
): NodeType[] {
	const patchesById = new Map(patches.map(patch => [patch.id, patch]));
	const stayingNodes: NodeType[] = [];
	const movedNodes: NodeType[] = [];

	for (const node of nodes) {
		const patch = patchesById.get(node.id);

		if (!patch) {
			stayingNodes.push(node);
			continue;
		}

		const shiftedNode =
			patch.deltaX || patch.deltaY
				? translateNode(node, patch.deltaX, patch.deltaY, snapToPixel)
				: node;

		if (patch.parentId === undefined) {
			stayingNodes.push(shiftedNode);
		} else {
			movedNodes.push({ ...shiftedNode, parentId: patch.parentId });
		}
	}

	return [...stayingNodes, ...movedNodes];
}

/**
 * Конец перетаскивания: перенести `ids` в контейнер под мировой точкой отпускания (или на страницу).
 * Вызывайте ПОСЛЕ того, как новые локальные x/y перетащенных узлов записаны в `tree.nodes`.
 * Возвращает новый массив узлов (тот же, если родитель не изменился).
 */
export function dropNodes<NodeType extends { id: string; parentId: string | null }>(
	tree: Tree<NodeType>,
	ids: readonly string[],
	point: Point,
	translateNode: (node: NodeType, deltaX: number, deltaY: number, snapToPixel: boolean) => NodeType,
	snanpToPixel: boolean
): readonly NodeType[] {
	const patches = reparent(tree, ids, dropParent(tree, point, ids));

	return patches.length > 0
		? applyPatches(tree.nodes, patches, translateNode, snanpToPixel)
		: tree.nodes;
}
