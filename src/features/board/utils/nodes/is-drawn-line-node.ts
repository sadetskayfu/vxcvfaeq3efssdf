import type { DrawnLineNode, MyNode } from '../../model/nodes';

export function isDrawnLineNode(node: MyNode | null | undefined): node is DrawnLineNode {
	return Boolean(node && node.type === 'drawnLine');
}
