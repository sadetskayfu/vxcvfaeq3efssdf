import type { MyNode, TextNode } from '../../model/nodes';

export function isTextNode(node: MyNode | null | undefined): node is TextNode {
	return Boolean(node && node.type === 'text');
}
