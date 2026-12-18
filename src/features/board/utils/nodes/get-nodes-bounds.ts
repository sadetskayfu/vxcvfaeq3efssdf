import { getRectsBounds } from '../geometry';
import { getNodeRect } from './get-node-rect';
import type { Rect } from '../../types';
import type Konva from 'konva';

export function getNodesBounds(
	nodeIds: Iterable<string>,
	nodeRefs: Map<string, Konva.Node>,
	relativeTo: 'stage' | 'viewport'
): Rect {
	const nodeRects: Rect[] = [];

	for (const id of nodeIds) {
		const nodeRef = nodeRefs.get(id);

		if (nodeRef) {
			nodeRects.push(getNodeRect(nodeRef, relativeTo));
		}
	}

	return getRectsBounds(nodeRects);
}
