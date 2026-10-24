import type { Node } from '../model';

export function isNodeSupportsRounding(node: Node) {
	return node.type === 'figure' && node.subType === 'rect'
}
