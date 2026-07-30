import { isKonvaGroupNode } from '../helpers/is-group-node';
import { isKonvaLineNode } from '../helpers/is-line-node';
import type { NodeType } from '../nodes';
import type Konva from 'konva';

export function isRotationValidToSnap(rotation: number) {
	return rotation === 0 || rotation === 90 || rotation === 180 || rotation === -90;
}

export function isNodeValidToSnap(node: Konva.Node | null | undefined) {
	if (!node) {
		return false;
	}

	if (isKonvaGroupNode(node) && (node.name() as NodeType) === 'DrawnLine') {
		return;
	}

	if (isKonvaLineNode(node)) {
		return;
	}

	const rotation = Math.round(node.rotation());

	if (!isRotationValidToSnap(rotation)) {
		return false;
	}

	return true;
}
