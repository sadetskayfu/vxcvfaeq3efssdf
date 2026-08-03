import { isNodeSupportsRotation, isRotationValid } from '../../nodes';
import type { Node } from '../../nodes';

export function isCenterAnchorsDisabled(selectedNodes: Node[]) {
	if (selectedNodes.length > 1) {
		for (let i = 0; i < selectedNodes.length; i++) {
			const node = selectedNodes[i];

			if (isNodeSupportsRotation(node) && !isRotationValid(node.rotation)) {
				return true;
			}
		}
	}

	return false;
}
