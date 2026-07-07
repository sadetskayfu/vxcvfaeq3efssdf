import type { NodeType } from '../model/node-manager';

export function isLineNode(nodeType: NodeType): nodeType is 'line' | 'arrow' {
	if (nodeType === 'arrow' || nodeType === 'line') {
		return true;
	}

	return false;
}
