import type { DrawnLineNode, Node } from '../model';

export function isDrawnLine(node: Node | null | undefined): node is DrawnLineNode {
	return Boolean(node && node.type === 'DrawnLine');
}
