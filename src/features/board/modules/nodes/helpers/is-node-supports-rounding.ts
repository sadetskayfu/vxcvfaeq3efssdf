import type { Node } from '../model';

export function isNodeSupportsRounding(node: Node) {
	return 'cornerRadius' in node;
}
