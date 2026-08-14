import type { Node } from '../model';

export function isNodeSupportsText(node: Node) {
	return 'text' in node;
}
