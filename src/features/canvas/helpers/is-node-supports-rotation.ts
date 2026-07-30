import type { Node } from '../nodes';

export function isNodeSupportsRotation(node: Node) {
	return 'rotation' in node
}
