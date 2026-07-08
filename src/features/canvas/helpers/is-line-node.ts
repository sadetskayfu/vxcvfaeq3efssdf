import Konva from 'konva';

export function isLineNode(node: Konva.Node): node is Konva.Line | Konva.Arrow {
	const nodeType = node.name();

	if (nodeType === 'Arrow' || nodeType === 'Line') {
		return true;
	}

	return false;
}
