import type { DrawnLineNode, Node } from '../model';

export function isDrawnLineNode(node: Node | null | undefined): node is DrawnLineNode {
	return Boolean(node && node.type === 'DrawnLine');
}
