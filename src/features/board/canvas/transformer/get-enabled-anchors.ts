import { isAxisAlignedAngle, normalizeAngle } from '../../utils/geometry';
import { isContainerNode, isNodeSupportsRotation } from '../../utils/nodes';
import { CORNER_ANCHOR_NAMES, X_ANCHOR_NAMES, Y_ANCHOR_NAMES } from './anchor-names';
import type { MyNode } from '../../model/nodes';

export function getEnabledAnchors(nodes: MyNode[]) {
	let xAnchorsDisabled = false;
	let yAnchorsDisabled = false;
	let rotateAnchorDisabled = false;

	if (nodes.length > 0) {
		for (let i = 0; i < nodes.length; i++) {
			if (xAnchorsDisabled && yAnchorsDisabled && rotateAnchorDisabled) {
				break;
			}

			const node = nodes[i];

			if (!rotateAnchorDisabled) {
				if (isContainerNode(node)) {
					rotateAnchorDisabled = true;
				}
			}

			if (!yAnchorsDisabled) {
				if (node.type === 'text') {
					yAnchorsDisabled = true;
				}
			}

			if (!yAnchorsDisabled || !xAnchorsDisabled) {
				if (
					nodes.length > 1 &&
					isNodeSupportsRotation(node) &&
					!isAxisAlignedAngle(normalizeAngle(node.rotation))
				) {
					yAnchorsDisabled = true;
					xAnchorsDisabled = true;
				}
			}
		}
	}

	return {
		anchors: [
			...CORNER_ANCHOR_NAMES,
			...(xAnchorsDisabled ? [] : X_ANCHOR_NAMES),
			...(yAnchorsDisabled ? [] : Y_ANCHOR_NAMES),
		],
		rotater: !rotateAnchorDisabled,
	};
}
