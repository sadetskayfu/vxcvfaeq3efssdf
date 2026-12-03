import type { FigureNode, MyNode } from '../../model/nodes';

export function isFigureNode(node: MyNode | null | undefined): node is FigureNode {
	return Boolean(node && node.type === 'figure');
}
