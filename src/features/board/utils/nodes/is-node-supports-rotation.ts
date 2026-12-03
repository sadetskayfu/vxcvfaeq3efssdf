import type { MyNode } from '../../model/nodes';

export function isNodeSupportsRotation(node: MyNode) {
	return 'rotation' in node;
}
