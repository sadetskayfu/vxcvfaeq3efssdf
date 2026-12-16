import { isKonvaGroup, isKonvaLine } from './is-konva-node';
import type Konva from 'konva';

export function getKonvaLine(node: Konva.Node | undefined | null) {
	if (isKonvaLine(node)) {
		return node;
	}

	if (isKonvaGroup(node)) {
		const child = node.getChildren()[0];

		if (isKonvaLine(child)) {
			return child;
		}
	}

	return null;
}
