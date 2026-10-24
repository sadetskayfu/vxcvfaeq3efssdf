import type { Node, TextNode } from '../model';

export function isTextNode(node: Node | null | undefined): node is TextNode {
	return Boolean(node && node.type === 'text');
}
