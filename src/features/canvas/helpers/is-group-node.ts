import Konva from 'konva';

export function isGroupNode(node: Konva.Node | null | undefined): node is Konva.Group {
	if (node && node instanceof Konva.Group) {
		return true;
	}

	return false;
}
