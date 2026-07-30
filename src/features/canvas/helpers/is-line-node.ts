import Konva from 'konva';
import type { LineNode, Node } from '../nodes';

export function isKonvaLineNode(
	node: Konva.Node | null | undefined
): node is Konva.Line | Konva.Arrow {
	if (node && (node instanceof Konva.Arrow || node instanceof Konva.Line)) {
		return true;
	}

	return false;
}

export function isLineNode(node: Node | null | undefined): node is LineNode {
	if (!node) {
		return false;
	}

	return node.type === 'Arrow' || node.type === 'Line';
}
