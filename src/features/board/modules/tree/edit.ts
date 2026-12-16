import { HierarchyError, reparent } from './drop';
import { boxesTouch, getOverlapRatio, unionBox } from './tree';
import type { Patch } from './drop';
import type { Box, Tree } from './tree';

/** Отступ вокруг обёрнутых слоёв при создании секции (SECTION_PAD в figcraft). */
export const SECTION_PADDING = 40;

/** Доля площади узла внутри контейнера, при которой узел считается лежащим в контейнере. */
export const MINIMUM_CONTAINER_OVERLAP_RATIO = 0.8;

/**
 * Нарисованный контейнер забирает соседей (узлов с тем же родителем), у которых внутри него лежит
 * не меньше 80% площади, если они видимы и не заблокированы (порт `take_enclosed`, но по доле площади).
 * Так узел, уже лежащий в другом контейнере, не отбирается: у него другой родитель.
 * `drawnId` уже должен быть в дереве с итоговым размером.
 */
export function takeOverlappedSiblings(
	tree: Tree,
	drawnId: string,
	minimumOverlapRatio = MINIMUM_CONTAINER_OVERLAP_RATIO
): Patch[] {
	const drawnWorldBox = tree.worldBox(drawnId);

	if (!drawnWorldBox) {
		return [];
	}

	const takenIds = tree.children(tree.parent(drawnId)).filter(siblingId => {
		const sibling = tree.node(siblingId);

		if (!sibling || siblingId === drawnId || sibling.hidden === true || sibling.locked === true) {
			return false;
		}

		const siblingWorldBox = tree.worldBox(siblingId);

		return (
			siblingWorldBox !== null &&
			getOverlapRatio(siblingWorldBox, drawnWorldBox) >= minimumOverlapRatio
		);
	});

	return reparent(tree, takenIds, drawnId);
}

/**
 * Куда класть новый узел с мировой рамкой `worldBox`: в самый глубокий контейнер,
 * где лежит не меньше 80% его площади. `null` — на страницу.
 */
export function findCreationParent(
	tree: Tree,
	worldBox: Box,
	minimumOverlapRatio = MINIMUM_CONTAINER_OVERLAP_RATIO
): string | null {
	return tree.containerByOverlap(worldBox, { minimumOverlapRatio });
}

/**
 * Узлы, оказавшиеся ПОЛНОСТЬЮ за пределами своего родителя (после ресайза родителя или самого узла),
 * выбрасываются из него. Новым родителем становится самый глубокий контейнер, в котором лежит не меньше
 * 80% площади узла (родитель, из которого выбрасывают, и сам узел не рассматриваются), иначе — страница.
 * Позиция в мире сохраняется. `candidateIds` — кого проверять (для ресайза фрейма — его дети).
 */
export function ejectNodesOutsideParent(tree: Tree, candidateIds: readonly string[]): Patch[] {
	const patches: Patch[] = [];

	for (const candidateId of candidateIds) {
		const parentId = tree.parent(candidateId);

		if (parentId === null) {
			continue;
		}

		const nodeWorldBox = tree.worldBox(candidateId);
		const parentWorldBox = tree.worldBox(parentId);

		if (!nodeWorldBox || !parentWorldBox || boxesTouch(nodeWorldBox, parentWorldBox)) {
			continue;
		}

		const excludedIds = new Set([candidateId, parentId, ...tree.descendants(candidateId)]);
		const newParentId = tree.containerByOverlap(nodeWorldBox, {
			exclude: excludedIds,
			minimumOverlapRatio: MINIMUM_CONTAINER_OVERLAP_RATIO,
		});

		patches.push(...reparent(tree, [candidateId], newParentId));
	}

	return patches;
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
 * (порт `structure::wrap`). Сам узел-обёртку и его место в массиве создаёте вы: поставьте его на место
 * самого верхнего из `ids`, а `patches` примените через `applyPatches`.
 * `padding` — отступ вокруг слоёв (для секции — `SECTION_PADDING`).
 */
export function wrapIn(tree: Tree, ids: readonly string[], wrapperId: string, padding = 0): Wrap {
	const rootIds = tree.roots(ids).filter(id => tree.has(id));

	if (rootIds.length === 0) {
		throw new HierarchyError('нечего оборачивать');
	}

	const drawOrder = new Map(tree.nodes.map((node, index) => [node.id, index]));
	const topmostId = [...rootIds]
		.sort((firstId, secondId) => (drawOrder.get(firstId) ?? 0) - (drawOrder.get(secondId) ?? 0))
		.at(-1)!;
	const parentId = tree.parent(topmostId);

	const unitedWorldBox = unionBox(rootIds.flatMap(id => tree.worldBox(id) ?? []));

	if (!unitedWorldBox) {
		throw new HierarchyError('у слоёв нет размеров');
	}

	const paddedWorldBox: Box = {
		minX: unitedWorldBox.minX - padding,
		minY: unitedWorldBox.minY - padding,
		maxX: unitedWorldBox.maxX + padding,
		maxY: unitedWorldBox.maxY + padding,
	};

	const parentOrigin = tree.contentOrigin(parentId);
	const box: Box = {
		minX: paddedWorldBox.minX - parentOrigin.x,
		minY: paddedWorldBox.minY - parentOrigin.y,
		maxX: paddedWorldBox.maxX - parentOrigin.x,
		maxY: paddedWorldBox.maxY - parentOrigin.y,
	};

	const patches: Patch[] = rootIds.map(id => {
		const sourceOrigin = tree.originOf(id);

		return {
			id,
			parentId: wrapperId,
			deltaX: sourceOrigin.x - paddedWorldBox.minX,
			deltaY: sourceOrigin.y - paddedWorldBox.minY,
		};
	});

	return { parentId, box, patches };
}

/**
 * «Ungroup» / «Remove frame»: дети выходят в родителя контейнера, оставаясь на месте в мире.
 * Сам контейнер удалите вы (`removeId`), а детей поставьте на его место в массиве.
 */
export function unwrap(tree: Tree, id: string): { patches: Patch[]; removeId: string } {
	if (!tree.isContainer(id)) {
		throw new HierarchyError('это не контейнер');
	}

	return { patches: reparent(tree, tree.children(id), tree.parent(id)), removeId: id };
}

/** Удаление контейнера уносит всё его содержимое: id всех, кого надо убрать из стора. */
export function withDescendants(tree: Tree, ids: readonly string[]): string[] {
	const allIds = new Set<string>();

	for (const id of ids) {
		allIds.add(id);

		for (const descendantId of tree.descendants(id)) {
			allIds.add(descendantId);
		}
	}

	return [...allIds];
}

/**
 * Контейнер получил новый габарит (в координатах родителя), а его содержимое должно остаться на
 * месте в мире. Возвращает сдвиги прямых детей (вложенные едут вместе со своими родителями).
 */
export function keepContentInPlace(tree: Tree, containerId: string, nextBox: Box): Patch[] {
	const currentBox = tree.localBox(containerId);

	if (!currentBox) {
		return [];
	}

	const deltaX = currentBox.minX - nextBox.minX;
	const deltaY = currentBox.minY - nextBox.minY;

	if (!deltaX && !deltaY) {
		return [];
	}

	return tree.children(containerId).map(childId => ({ id: childId, deltaX, deltaY }));
}
