import { type Box, type Point, type Tree, boxEncloses, boxesTouch } from './tree';

/**
 * Рамка выделения (порт `marquee_select` / `marquee_within` из figcraft, правила Figma):
 * каждый затронутый верхнеуровневый слой выбирается целиком, кроме фрейма с детьми и секции:
 * если рамка охватывает его полностью — он сам, иначе — затронутые ею слои внутри.
 * Фрейм, в котором рамка началась, выбирается только вместе с другим артбордом.
 */
export function marqueeSelect(tree: Tree, rect: Box, start: Point): string[] {
	const { root, startInside } = marqueeRoot(tree, start);
	const touched = touchedChildren(tree, root, rect);

	type Act = 'whole' | 'open' | 'partial' | 'skip';
	const classified = touched.map(id => {
		const container = tree.isContainer(id);
		const opens = container && tree.children(id).length > 0;
		const wb = tree.worldBox(id);
		const enclosed = !!wb && boxEncloses(rect, wb);
		const emptyFrame = tree.kind(id) === 'frame' && !opens;
		let act: Act;
		if (startInside === id) act = 'open';
		else if (opens) act = enclosed ? 'whole' : 'partial';
		else if (emptyFrame || !container || enclosed) act = 'whole';
		else act = 'skip';
		return { id, act, wholeContainer: container && act === 'whole' };
	});
	const topLevel = classified.some(c => c.wholeContainer);

	const out: string[] = [];
	for (const { id, act } of classified) {
		if (act === 'whole') out.push(id);
		else if (act === 'open' || act === 'partial') {
			if (topLevel) out.push(id);
			else out.push(...touchedChildren(tree, id, rect));
		}
	}
	return out;
}

/** Нужные для рамки: секции (раскрытые) до первого фрейма — корень, фрейм — «внутри которого начали». */
function marqueeRoot(tree: Tree, start: Point): { root: string | null; startInside: string | null } {
	const deepest = tree.containerAt(start);
	let within: string | null = null;
	for (const id of deepest === null ? [] : tree.chain(deepest)) {
		const k = tree.kind(id);
		if (k === 'section') within = id;
		else if (k === 'frame') {
			within = id;
			break;
		} else break;
	}
	if (within === null) return { root: null, startInside: null };
	if (tree.kind(within) === 'section') return { root: within, startInside: null };
	return { root: tree.parent(within), startInside: within };
}

function touchedChildren(tree: Tree, parent: string | null, rect: Box): string[] {
	return tree.children(parent).filter(id => {
		const n = tree.node(id);
		if (!n || n.visible === false || n.locked === true) return false;
		const b = tree.worldBox(id);
		return !!b && boxesTouch(b, rect);
	});
}
