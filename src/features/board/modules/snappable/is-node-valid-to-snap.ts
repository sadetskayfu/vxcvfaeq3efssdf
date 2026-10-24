import { isKonvaGroup, isKonvaLine, isRotationValid } from '../nodes';
import type { NodeType } from '../nodes';
import type Konva from 'konva';

export function isNodeValidToSnap(node: Konva.Node | null | undefined) {
	if (!node) {
		return false;
	}

	if (isKonvaGroup(node) && (node.name() as NodeType) === 'drawnLine') {
		return false;
	}

	if (isKonvaLine(node)) {
		return false;
	}

	if (!isRotationValid(node.rotation())) {
		return false;
	}

	return true;
}
