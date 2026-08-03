import type { Node } from '../model';

export function isNodeSupportsRotation(node: Node) {
	return 'rotation' in node;
}
