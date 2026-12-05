import { HierarchyError, type Patch, reparent } from './drop';
import { type Box, type Tree, boxEncloses, unionBox } from './tree';

/** Отступ секции вокруг обёрнутых слоёв (SECTION_PAD в figcraft). */
export const SECTION_PAD = 40;

/**
 * Нарисованный фрейм (секция) забирает соседей, лежащих в нём целиком, видимых и разблокированных
 * (порт `take_enclosed`). Фрейм секции не берёт. `drawn` уже должен быть в дереве, с итоговым размером.
 */
export function takeEnclosed(tree: Tree, drawn: string): Patch[] {
	const area = tree.worldBox(drawn);
	if (!area) return [];
	const section = tree.kind(drawn) === 'section';
	const inside = tree.children(tree.parent(drawn)).filter(id => {
		const n = tree.node(id);
		if (!n || id === drawn || n.visible === false || n.locked === true) return false;
		if (!section && tree.kind(id) === 'section') return false;
		const b = tree.worldBox(id);
		return !!b && boxEncloses(area, b);
	});
	return reparent(tree, inside, drawn);
}

/** Куда класть новый узел, нарисованный/брошенный в мировой точке (порт `frame_at` из draw_down). */
export function creationParent(tree: Tree, point: { x: number; y: number }, kind: 'frame' | 'section' | 'leaf'): string | null {
	return tree.containerAt(point, { accepts: id => kind !== 'section' || tree.kind(id) === 'section' });
}

export type Wrap = {
	/** Родитель новой обёртки: там, где лежал самый верхний слой. */
	parentId: string | null;
	/** Габарит обёртки в координатах родителя. */
	box: Box;
	/** Перенос слоёв в обёртку; `wrapperId` в патчах — id, который вы передали. */
	patches: Patch[];
};

/**
 * «Frame selection» / «Section selection»: считает габарит и перенос слоёв в новую обёртку
 * (порт `structure::wrap`). Сами узел-обёртку и порядок в массиве создаёте вы: поставьте её на место
 * самого верхнего из `ids`, а `patches` примените `applyPatches`.
 */
export function wrapIn(tree: Tree, ids: readonly string[], kind: 'frame' | 'section', wrapperId: string): Wrap {
	const roots = tree.roots(ids).filter(id => tree.has(id));
	if (!roots.length) throw new HierarchyError('нечего оборачивать');
	if (kind === 'section' && !roots.every(id => { const p = tree.parent(id); return p === null || tree.kind(p) === 'section'; })) {
		throw new HierarchyError('в секцию оборачиваются только слои со страницы или из секции');
	}
	if (kind === 'frame' && roots.some(id => tree.kind(id) === 'section')) throw new HierarchyError('секции нельзя класть во фреймы');

	const order = new Map(tree.nodes.map((n, i) => [n.id, i]));
	const top = [...roots].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0)).at(-1)!;
	const parentId = tree.parent(top);

	let world = unionBox(roots.flatMap(id => tree.worldBox(id) ?? []));
	if (!world) throw new HierarchyError('у слоёв нет размеров');
	if (kind === 'section') world = { x0: world.x0 - SECTION_PAD, y0: world.y0 - SECTION_PAD, x1: world.x1 + SECTION_PAD, y1: world.y1 + SECTION_PAD };

	const po = tree.contentOrigin(parentId);
	const box: Box = { x0: world.x0 - po.x, y0: world.y0 - po.y, x1: world.x1 - po.x, y1: world.y1 - po.y };
	const patches: Patch[] = roots.map(id => {
		const from = tree.originOf(id);
		return { id, parentId: wrapperId, dx: from.x - world!.x0, dy: from.y - world!.y0 };
	});
	return { parentId, box, patches };
}

/**
 * «Ungroup» / «Remove frame»: дети выходят в родителя контейнера, оставаясь на месте в мире.
 * Сам контейнер удалите (`removeIds`). Порядок: поставьте детей на место контейнера в массиве.
 */
export function unwrap(tree: Tree, id: string): { patches: Patch[]; removeId: string } {
	if (!tree.isContainer(id)) throw new HierarchyError('это не фрейм и не секция');
	const parent = tree.parent(id);
	const kids = tree.children(id);
	// фрейм не может вместить секции, но и выпускает их туда, где секции допустимы
	return { patches: reparent(tree, kids, parent), removeId: id };
}

/** Удаление контейнера уносит всё его содержимое: id всех, кого надо убрать из стора. */
export function withDescendants(tree: Tree, ids: readonly string[]): string[] {
	const out = new Set<string>();
	for (const id of ids) {
		out.add(id);
		for (const d of tree.descendants(id)) out.add(d);
	}
	return [...out];
}

/**
 * Контейнер получил новый габарит (в координатах родителя), а его содержимое должно остаться на
 * месте в мире: так ведёт себя секция при любом ресайзе и фрейм при ресайзе с зажатым Cmd/Ctrl.
 * У обычного фрейма дети едут вместе с левым верхним углом (ограничения «Left/Top»), там патчи не нужны.
 * Возвращает сдвиги прямых детей (вложенные едут вместе со своими родителями).
 */
export function keepContentInPlace(tree: Tree, id: string, next: Box): Patch[] {
	const before = tree.localBox(id);
	if (!before) return [];
	const dx = before.x0 - next.x0;
	const dy = before.y0 - next.y0;
	if (!dx && !dy) return [];
	return tree.children(id).map(child => ({ id: child, dx, dy }));
}
