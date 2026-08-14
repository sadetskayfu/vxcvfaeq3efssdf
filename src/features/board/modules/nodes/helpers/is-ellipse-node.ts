import type { EllipseShape, Node } from '../model';

export function isEllipseNode(node: Node | null | undefined): node is EllipseShape {
	return Boolean(node && node.type === 'Ellipse');
}
