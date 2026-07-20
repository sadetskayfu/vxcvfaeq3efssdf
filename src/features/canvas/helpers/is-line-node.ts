import Konva from 'konva';

export function isLineNode(node: Konva.Node | null | undefined): node is Konva.Line | Konva.Arrow {
	if (node && (node instanceof Konva.Arrow || node instanceof Konva.Line)) {
		return true;
	}

	return false;
}
