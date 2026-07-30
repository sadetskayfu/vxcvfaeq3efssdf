import Konva from 'konva';
import type { ShapeNode, Node } from '../nodes';

export function isKonvaShapeNode(node: Konva.Node | null | undefined): node is Konva.Shape {
	if (node && node instanceof Konva.Shape) {
		return true;
	}

	return false;
}

export function isShapeNode(node: Node | null | undefined): node is ShapeNode {
	if (!node) {
		return false
	}

	return node.type === 'Rectangle' || node.type === 'Ellipse'
}
