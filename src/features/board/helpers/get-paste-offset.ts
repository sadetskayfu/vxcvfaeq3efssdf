import { getRectsBounds, type Node } from '../modules/nodes';
import type { Position, Rect } from '../types';

/**
 * Where to move a pasted selection so that it lands in the middle of the screen.
 *
 * The selection is measured with the rects the board already publishes for every
 * mounted node, so it is exact for every node type — rotations, curves and the
 * real height of text included. Nodes without a rect are left out of the
 * measurement; when nothing is measurable the offset is `null` and the caller
 * pastes in place.
 */
export function getPasteOffset({
	copiedNodes,
	nodeRects,
	target,
}: {
	copiedNodes: Node[];
	nodeRects: Record<string, Rect>;
	target: Position;
}): Position | null {
	const rects = copiedNodes
		.map(node => nodeRects[node.id])
		.filter((rect): rect is Rect => Boolean(rect));

	const bounds = getRectsBounds(rects);

	if (!bounds) {
		return null;
	}

	return {
		x: target.x - (bounds.x + bounds.width / 2),
		y: target.y - (bounds.y + bounds.height / 2),
	};
}
