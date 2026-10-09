import { isLineNode } from './is-line-node';
import type { Node } from '../model';
import type { Position } from '@/features/board/types';

export function offsetNode(node: Node, offset: Position): Node {
	if (isLineNode(node)) {
		return {
			...node,
			points: node.points.map(point => ({
				...point,
				x: point.x + offset.x,
				y: point.y + offset.y,
			})),
		};
	}

	return { ...node, x: node.x + offset.x, y: node.y + offset.y };
}
