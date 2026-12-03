import type { LineNode, MyNode } from '../../model/nodes';

export function isLineNode(node: MyNode | null | undefined): node is LineNode {
	return Boolean(node && node.type === 'line');
}
