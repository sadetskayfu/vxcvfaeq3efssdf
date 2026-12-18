import { roundPoint } from '../geometry';
import { isLineNode } from './is-node';
import type { MyNode } from '../../model/nodes';

export function translateNode(node: MyNode, dx: number, dy: number, roundToPixel: boolean): MyNode {
	if (isLineNode(node)) {
		return {
			...node,
			points: node.points.map(p => roundPoint({ x: p.x + dx, y: p.y + dy }, roundToPixel)),
		};
	}
	return {
		...node,
		...roundPoint({ x: node.x + dx, y: node.y + dy }, roundToPixel),
	};
}
