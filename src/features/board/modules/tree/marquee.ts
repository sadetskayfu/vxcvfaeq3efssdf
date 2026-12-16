import { boxEncloses } from './tree';
import type { Box, Point, Tree } from './tree';

/**
 * Рамка выделения (порт `marquee_select` / `marquee_within` из figcraft, правила секции):
 * каждый затронутый слой выбирается целиком, кроме контейнера с детьми: если рамка охватывает
 * его полностью — он сам, иначе — затронутые ею слои внутри. Если рамка началась внутри контейнера,
 * выбираются слои этого контейнера (контекст рамки). Линии выбираются по самой линии,
 * а не по её габариту. Если выбран охваченный контейнер верхнего уровня, его дети в выбор не попадают.
 */
export function marqueeSelect(tree: Tree, marqueeBox: Box, startPoint: Point): string[] {
	const rootId = tree.containerAt(startPoint);
	const touchedIds = findTouchedChildren(tree, rootId, marqueeBox);

	type Action = 'whole' | 'partial' | 'skip';

	const classified = touchedIds.map(id => {
		const isContainer = tree.isContainer(id);
		const hasChildren = isContainer && tree.children(id).length > 0;
		const worldBox = tree.worldBox(id);
		const isEnclosed = worldBox !== null && boxEncloses(marqueeBox, worldBox);

		let action: Action;

		if (hasChildren) {
			action = isEnclosed ? 'whole' : 'partial';
		} else if (!isContainer || isEnclosed) {
			action = 'whole';
		} else {
			action = 'skip';
		}

		return { id, action, isWholeContainer: isContainer && action === 'whole' };
	});

	const hasWholeContainer = classified.some(item => item.isWholeContainer);
	const selectedIds: string[] = [];

	for (const { id, action } of classified) {
		if (action === 'whole') {
			selectedIds.push(id);
		} else if (action === 'partial') {
			if (hasWholeContainer) {
				selectedIds.push(id);
			} else {
				selectedIds.push(...findTouchedChildren(tree, id, marqueeBox));
			}
		}
	}

	return tree.roots(selectedIds);
}

function findTouchedChildren(tree: Tree, parentId: string | null, marqueeBox: Box): string[] {
	return tree.children(parentId).filter(childId => {
		const node = tree.node(childId);

		if (!node || node.hidden === true || node.locked === true) {
			return false;
		}

		return tree.intersectsWorldBox(childId, marqueeBox);
	});
}
