import type { ImageNode, MyNode } from '../../model/nodes';

export function isImageNode(node: MyNode | null | undefined): node is ImageNode {
	return Boolean(node && node.type === 'image');
}
