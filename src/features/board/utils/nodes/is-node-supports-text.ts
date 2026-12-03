import type { MyNode } from '../../model/nodes';

export function isNodeSupportsText(node: MyNode) {
	return 'text' in node;
}
