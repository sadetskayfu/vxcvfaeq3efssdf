import type { Tree } from './tree';

/**
 * Что выбирает клик по листу `leaf` (порт `select_target` / `level_target` из figcraft).
 * Правила как в Figma: верхнеуровневый фрейм работает как артборд, клик выбирает его ПРЯМОГО
 * ребёнка (вложенный фрейм выбирается целиком); фреймы внутри секции — тоже артборды;
 * если уже что-то выделено, клики по соседям и их содержимому разрешаются относительно
 * этого контекста — так двойной клик «заходит» внутрь. `deep` (Cmd/Ctrl) выбирает сам лист.
 */
export function pickTarget(tree: Tree, leaf: string, selection: readonly string[] = [], deep = false): string {
	if (deep || !tree.has(leaf)) return leaf;
	const chain = tree.chain(leaf);
	const top = chain[0];

	let best: number | null = null;
	for (const s of selection) {
		const parent = tree.parent(s);
		if (parent === null) continue;
		const pos = chain.indexOf(parent);
		if (pos >= 0 && pos + 1 < chain.length) best = best === null ? pos + 1 : Math.max(best, pos + 1);
	}
	if (best !== null) return chain[best];

	if (tree.isContainer(top) && chain.length > 1) {
		// секции содержат фреймы: фрейм внутри секции — артборд
		let i = 1;
		while (tree.kind(chain[i - 1]) === 'section' && tree.isContainer(chain[i]) && i + 1 < chain.length) i++;
		return chain[i];
	}
	return top;
}

/** Двойной клик: на уровень глубже выделенного слоя, который содержит `leaf`. */
export function enterTarget(tree: Tree, leaf: string, selection: readonly string[]): string {
	const chain = tree.chain(leaf);
	let last = -1;
	chain.forEach((id, i) => {
		if (selection.includes(id)) last = i;
	});
	return last >= 0 && last + 1 < chain.length ? chain[last + 1] : pickTarget(tree, leaf, selection);
}

/** Верхнеуровневый «артборд»: фрейм на странице или прямо в секции. */
export function isBoard(tree: Tree, id: string): boolean {
	if (tree.kind(id) === 'leaf') return false;
	const parent = tree.parent(id);
	return parent === null || tree.kind(parent) === 'section';
}

/**
 * Может ли узел сейчас стать целью drag: то же, что выберет клик по нему самому.
 * Используйте как `draggable` в Konva: нажатие на недоступный узел «всплывёт» к ближайшему
 * доступному предку, и тащить будет он (Konva запускает drag у самого вложенного draggable).
 */
export function isDragTarget(tree: Tree, id: string, selection: readonly string[]): boolean {
	return !tree.isLocked(id) && pickTarget(tree, id, selection) === id;
}

/**
 * Фон артборда с содержимым (не выделенного) не таскается: нажатие по нему начинает рамку
 * выделения, а тащить такой фрейм можно за подпись или когда он уже выделен (как в Figma).
 * Для `<Rect listening={...}>` фона фрейма или секции.
 */
export function backgroundListens(tree: Tree, id: string, selection: readonly string[]): boolean {
	if (!isBoard(tree, id) || tree.children(id).length === 0) return true;
	return selection.includes(id);
}
