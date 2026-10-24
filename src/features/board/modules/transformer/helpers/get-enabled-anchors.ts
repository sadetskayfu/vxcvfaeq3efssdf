import { isNodeSupportsRotation, isRotationValid, isTextNode } from '../../nodes';
import type { Node } from '../../nodes';

export function getEnabledAnchors(selectedNodes: Node[]) {
	let verticalAnchors = ['top-center', 'bottom-center'];
	let horizontalAnchors = ['middle-left', 'middle-right'];
	let cornerAnchors = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

	if (selectedNodes.length > 0) {
		for (let i = 0; i < selectedNodes.length; i++) {
			if (verticalAnchors.length === 0 && horizontalAnchors.length === 0) {
				break;
			}

			const node = selectedNodes[i];

			if (isTextNode(node)) {
				verticalAnchors = [];
			}

			if (
				selectedNodes.length > 1 &&
				isNodeSupportsRotation(node) &&
				!isRotationValid(node.rotation)
			) {
				verticalAnchors = [];
				horizontalAnchors = [];
			}
		}
	}

	return [...verticalAnchors, ...horizontalAnchors, ...cornerAnchors];
}
