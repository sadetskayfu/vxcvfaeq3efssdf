import type { MyNode } from '../../model/nodes';

export function isNodeSupportsRounding(node: MyNode) {
	return 'cornerRadius' in node
}
