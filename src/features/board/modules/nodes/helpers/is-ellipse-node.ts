import type { EllipseNode, Node } from '../model';

export function isEllipseNode(node: Node | null | undefined): node is EllipseNode {
	return Boolean(node && node.type === 'Ellipse');
}
