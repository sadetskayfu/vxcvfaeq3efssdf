import type { ImageNode, Node } from '../model';

export function isImageNode(node: Node | null | undefined): node is ImageNode {
	return Boolean(node && node.type === 'image');
}
