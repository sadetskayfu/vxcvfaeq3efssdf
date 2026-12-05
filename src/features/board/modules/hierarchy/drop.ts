import { type Point, type Tree } from './tree';

export type Patch = {
	id: string;
	/** undefined — родитель не меняется (только сдвиг). */
	parentId?: string | null;
	/** Сколько прибавить к позиции узла (x, y или точки линии), чтобы он остался на месте в мире. */
	dx: number;
	dy: number;
};

export class HierarchyError extends Error {}

/** Секции лежат на странице или в секциях, остальное — в фреймах и секциях. */
export function canContain(tree: Tree, parent: string | null, child: string): boolean {
	if (parent === null) return true;
	if (!tree.isContainer(parent)) return false;
	if (tree.kind(child) === 'section') return tree.kind(parent) === 'section';
	return true;
}

/**
 * Куда упадут `moving`, если отпустить мышь в мировой точке `point` (порт `drop::drag_parent`).
 * Решает указатель, а не габарит фигуры; сами перетаскиваемые узлы и их потомки пропускаются.
 * null — на страницу.
 */
export function dropParent(tree: Tree, point: Point, moving: readonly string[]): string | null {
	const exclude = new Set<string>();
	for (const m of moving) {
		exclude.add(m);
		for (const d of tree.descendants(m)) exclude.add(d);
	}
	return tree.containerAt(point, { exclude, accepts: id => moving.every(m => canContain(tree, id, m)) });
}

/**
 * Перенос `ids` под `newParent` с сохранением мировой позиции (порт `Document::reparent`).
 * Возвращает только реальные изменения. Бросает HierarchyError при цикле или запрещённой вложенности.
 */
export function reparent(tree: Tree, ids: readonly string[], newParent: string | null): Patch[] {
	const target = tree.contentOrigin(newParent);
	const out: Patch[] = [];
	for (const id of tree.roots(ids)) {
		if (!tree.has(id)) continue;
		if (id === newParent || (newParent !== null && tree.isAncestor(id, newParent))) {
			throw new HierarchyError(`цикл: ${id} нельзя поместить в ${newParent}`);
		}
		if (!canContain(tree, newParent, id)) {
			throw new HierarchyError(tree.kind(newParent === null ? id : newParent) === 'leaf' ? 'родитель не контейнер' : 'секции кладутся только на страницу или в секции');
		}
		if (tree.parent(id) === newParent) continue;
		const from = tree.originOf(id);
		out.push({ id, parentId: newParent, dx: from.x - target.x, dy: from.y - target.y });
	}
	return out;
}

/** Применить патчи: сменить parentId, сдвинуть узел, перенесённые поднять наверх порядка отрисовки. */
export function applyPatches<N extends { id: string; parentId: string | null }>(
	nodes: readonly N[],
	patches: readonly Patch[],
	translate: (node: N, dx: number, dy: number) => N
): N[] {
	const byId = new Map(patches.map(p => [p.id, p]));
	const stay: N[] = [];
	const moved: N[] = [];
	for (const n of nodes) {
		const p = byId.get(n.id);
		if (!p) {
			stay.push(n);
			continue;
		}
		const shifted = p.dx || p.dy ? translate(n, p.dx, p.dy) : n;
		if (p.parentId === undefined) {
			stay.push(shifted);
		} else {
			moved.push({ ...shifted, parentId: p.parentId });
		}
	}
	return [...stay, ...moved];
}

/**
 * Конец перетаскивания: перенести `ids` в контейнер под мировой точкой отпускания (или на страницу).
 * Вызывайте ПОСЛЕ того, как новые локальные x/y перетащенных узлов записаны в `tree.nodes`.
 * Возвращает новый массив узлов (тот же, если родитель не изменился).
 */
export function dropNodes<N extends { id: string; parentId: string | null }>(
	tree: Tree<N>,
	ids: readonly string[],
	point: Point,
	translate: (node: N, dx: number, dy: number) => N
): readonly N[] {
	const patches = reparent(tree, ids, dropParent(tree, point, ids));
	return patches.length ? applyPatches(tree.nodes, patches, translate) : tree.nodes;
}
