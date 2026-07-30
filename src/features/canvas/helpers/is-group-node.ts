import Konva from 'konva';

export function isKonvaGroupNode(node: Konva.Node | null | undefined): node is Konva.Group {
	if (node && node instanceof Konva.Group) {
		return true;
	}

	return false;
}
