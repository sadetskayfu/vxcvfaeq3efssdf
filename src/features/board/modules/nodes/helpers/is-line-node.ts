import type { LineNode, Node } from '../model';

export function isLineNode(node: Node | null | undefined): node is LineNode {
	return Boolean(node && (node.type === 'Arrow' || node.type === 'Line'));
}
