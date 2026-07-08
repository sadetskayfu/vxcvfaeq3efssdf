import Konva from 'konva';

export function isEllipseNode(node: Konva.Node): node is Konva.Ellipse {
	const nodeType = node.name();

	if (nodeType === 'Ellipse') {
		return true;
	}

	return false;
}
