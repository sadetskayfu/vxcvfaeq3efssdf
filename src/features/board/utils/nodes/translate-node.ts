import { roundTo } from '@/shared/utils';
import { ROUNDING_DECIMALS } from '../../constants';
import { isLineNode } from './is-line-node';
import type { MyNode } from '../../model/nodes';

export function translateNode(node: MyNode, dx: number, dy: number): MyNode {
	if (isLineNode(node)) {
		return {
			...node,
			points: node.points.map(p => ({
				...p,
				x: roundTo(p.x + dx, ROUNDING_DECIMALS),
				y: roundTo(p.y + dy, ROUNDING_DECIMALS),
			})),
		};
	}
	return {
		...node,
		x: roundTo(node.x + dx, ROUNDING_DECIMALS),
		y: roundTo(node.y + dy, ROUNDING_DECIMALS),
	};
}
