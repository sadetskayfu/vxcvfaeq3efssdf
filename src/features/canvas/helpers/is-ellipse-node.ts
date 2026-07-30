import Konva from 'konva';

export function isKonvaEllipseNode(node: Konva.Node | null | undefined): node is Konva.Ellipse {
	if (node && node instanceof Konva.Ellipse) {
		return true;
	}

	return false;
}
