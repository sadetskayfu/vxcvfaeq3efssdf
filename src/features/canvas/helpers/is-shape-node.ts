import Konva from 'konva';

export function isShapeNode(node: Konva.Node | null | undefined): node is Konva.Shape {
	if (node && node instanceof Konva.Shape) {
		return true;
	}

	return false;
}
