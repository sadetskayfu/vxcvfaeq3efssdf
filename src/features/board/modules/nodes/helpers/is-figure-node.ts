import type { Node, FigureNode } from '../model';

export function isFigureNode(node: Node | null | undefined): node is FigureNode {
	return Boolean(node && node.type === 'figure');
}
