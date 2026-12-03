import { isLineNode } from './is-line-node';
import type { MyNode } from '../../model/nodes';
import type { Position } from '../../types';

export function offsetNode(node: MyNode, offset: Position): MyNode {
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
