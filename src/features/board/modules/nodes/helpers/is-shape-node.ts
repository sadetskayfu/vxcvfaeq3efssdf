import type { Node, ShapeNode } from '../model';

export function isShapeNode(node: Node | null | undefined): node is ShapeNode {
	return Boolean(node && (node.type === 'Rectangle' || node.type === 'Ellipse'));
}
